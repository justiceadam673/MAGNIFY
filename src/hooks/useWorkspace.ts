import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { toDay } from "@/lib/dates";
import { subDays } from "date-fns";
import type { Entry, Goal, Vision } from "@/lib/visions";

const PAGE = 1000; // Supabase returns at most this many rows per request.
const HISTORY_DAYS = 370;

const useUserId = () => useAuth().session?.user.id ?? "";

const fail = (error: Error) => toast.error(error.message || "That did not save. Please try again.");

export const useVisions = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ["visions", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Vision[]> => {
      const { data, error } = await supabase
        .from("visions")
        .select("*, goals(*)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("created_at", { referencedTable: "goals", ascending: true });
      if (error) throw error;
      return data;
    },
  });
};

export const useEntries = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ["entries", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Entry[]> => {
      const since = toDay(subDays(new Date(), HISTORY_DAYS));
      const all: Entry[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("tracker_entries")
          .select("id, goal_id, date, status, note, created_at, goals!inner(visions!inner(user_id))")
          .eq("goals.visions.user_id", userId)
          .gte("date", since)
          .order("date", { ascending: false })
          .order("id")
          .range(from, from + PAGE - 1);
        if (error) throw error;
        all.push(...data.map(({ goals: _goals, ...entry }) => entry));
        if (data.length < PAGE) return all;
      }
    },
  });
};

export const useJournals = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ["journals", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journals")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
};

export const useProfile = () => {
  const { session } = useAuth();
  const userId = session?.user.id ?? "";
  const query = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const fullName = session?.user.user_metadata?.full_name as string | undefined;
  const name = query.data?.display_name || fullName || session?.user.email?.split("@")[0] || "friend";
  return { ...query, name, firstName: name.split(" ")[0] };
};

export type NewGoal = Omit<TablesInsert<"goals">, "vision_id">;

/** Row-level security makes a refused write look like a write to zero rows, so check that a row came back. */
const mustChange = (rows: unknown[] | null) => {
  if (!rows?.length) throw new Error("Nothing was changed. Refresh the page and try again.");
};

export const useVisionActions = () => {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all(["visions", "entries", "journals"].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));

  const createVision = useMutation({
    mutationFn: async ({ vision, goals }: { vision: Omit<TablesInsert<"visions">, "user_id">; goals: NewGoal[] }) => {
      const { data, error } = await supabase
        .from("visions")
        .insert({ ...vision, user_id: userId })
        .select()
        .single();
      if (error) throw error;
      if (goals.length) {
        const { error: goalsError } = await supabase
          .from("goals")
          .insert(goals.map((goal) => ({ ...goal, vision_id: data.id })));
        if (goalsError) {
          // Do not leave an empty vision behind when its goals could not be saved.
          await supabase.from("visions").delete().eq("id", data.id);
          throw goalsError;
        }
      }
      return data;
    },
    onSuccess: refresh,
    onError: fail,
  });

  const updateVision = useMutation({
    mutationFn: async ({ id, ...changes }: TablesUpdate<"visions"> & { id: string }) => {
      const { data, error } = await supabase.from("visions").update(changes).eq("id", id).select("id");
      if (error) throw error;
      mustChange(data);
    },
    onSuccess: refresh,
    onError: fail,
  });

  const deleteVision = useMutation({
    mutationFn: async (vision: Vision) => {
      const goalIds = vision.goals.map((goal) => goal.id);
      const detach = await supabase.from("journals").update({ vision_id: null }).eq("vision_id", vision.id);
      if (detach.error) throw detach.error;
      if (goalIds.length) {
        const entries = await supabase.from("tracker_entries").delete().in("goal_id", goalIds);
        if (entries.error) throw entries.error;
        const goals = await supabase.from("goals").delete().in("id", goalIds);
        if (goals.error) throw goals.error;
      }
      const { data, error } = await supabase.from("visions").delete().eq("id", vision.id).select("id");
      if (error) throw error;
      mustChange(data);
    },
    onSettled: refresh,
    onError: fail,
  });

  const addGoal = useMutation({
    mutationFn: async (goal: TablesInsert<"goals">) => {
      const { error } = await supabase.from("goals").insert(goal);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: fail,
  });

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...changes }: TablesUpdate<"goals"> & { id: string }) => {
      const { data, error } = await supabase.from("goals").update(changes).eq("id", id).select("id");
      if (error) throw error;
      mustChange(data);
    },
    onMutate: async ({ id, ...changes }) => {
      await queryClient.cancelQueries({ queryKey: ["visions"] });
      const key = ["visions", userId];
      const previous = queryClient.getQueryData<Vision[]>(key);
      queryClient.setQueryData<Vision[]>(key, (visions) =>
        visions?.map((vision) => ({
          ...vision,
          goals: vision.goals.map((goal) => (goal.id === id ? ({ ...goal, ...changes } as Goal) : goal)),
        })),
      );
      return { previous };
    },
    onError: (error, _changes, context) => {
      queryClient.setQueryData(["visions", userId], context?.previous);
      fail(error);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["visions"] }),
  });

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      const entries = await supabase.from("tracker_entries").delete().eq("goal_id", id);
      if (entries.error) throw entries.error;
      const { data, error } = await supabase.from("goals").delete().eq("id", id).select("id");
      if (error) throw error;
      mustChange(data);
    },
    onSettled: refresh,
    onError: fail,
  });

  return { createVision, updateVision, deleteVision, addGoal, updateGoal, deleteGoal };
};

export type EntryStatus = "done" | "skipped";

/** Sets, changes or (with status null) clears the entry for a goal on a day. */
export const useTrack = () => {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const key = ["entries", userId];

  return useMutation({
    mutationKey: ["track"],
    scope: { id: "track" }, // Quick taps run one after another, so none can overtake the last.
    mutationFn: async ({
      goalId,
      date,
      status,
      note,
    }: {
      goalId: string;
      date: string;
      status: EntryStatus | null;
      note?: string | null;
    }) => {
      const table = () => supabase.from("tracker_entries");
      const { data: found, error: findError } = await table().select("id").eq("goal_id", goalId).eq("date", date);
      if (findError) throw findError;
      const ids = found.map((entry) => entry.id);
      if (status === null) {
        if (!ids.length) return;
        const { data, error } = await table().delete().in("id", ids).select("id");
        if (error) throw error;
        mustChange(data);
      } else if (ids.length) {
        const changes = note === undefined ? { status } : { status, note };
        const { data, error } = await table().update(changes).in("id", ids).select("id");
        if (error) throw error;
        mustChange(data);
      } else {
        const { error } = await table().insert({ goal_id: goalId, date, status, note: note ?? null });
        if (error) throw error;
      }
    },
    onMutate: async ({ goalId, date, status, note }) => {
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Entry[]>(key, (entries = []) => {
        const existing = entries.find((entry) => entry.goal_id === goalId && entry.date === date);
        const others = entries.filter((entry) => entry !== existing);
        if (status === null) return others;
        const base = existing ?? { id: `new-${goalId}-${date}`, created_at: new Date().toISOString(), note: null };
        return [
          { ...base, goal_id: goalId, date, status, note: note === undefined ? base.note : note },
          ...others,
        ].sort((a, b) => b.date.localeCompare(a.date));
      });
    },
    onError: fail,
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: ["track"] }) === 1) {
        return queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
};

export const useJournalActions = () => {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["journals"] });

  const saveJournal = useMutation({
    mutationFn: async ({ id, ...entry }: Omit<TablesInsert<"journals">, "user_id">) => {
      if (id) {
        const { data, error } = await supabase
          .from("journals")
          .update({ ...entry, updated_at: new Date().toISOString() })
          .eq("id", id)
          .select("id");
        if (error) throw error;
        mustChange(data);
      } else {
        const { error } = await supabase.from("journals").insert({ ...entry, user_id: userId });
        if (error) throw error;
      }
    },
    onSuccess: refresh,
    onError: fail,
  });

  const deleteJournal = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("journals").delete().eq("id", id).select("id");
      if (error) throw error;
      mustChange(data);
    },
    onSuccess: refresh,
    onError: fail,
  });

  return { saveJournal, deleteJournal };
};

export const useSaveProfile = () => {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (changes: Pick<TablesUpdate<"profiles">, "display_name" | "tracker_default">) => {
      const user = session!.user;
      const { data, error } = await supabase.from("profiles").update(changes).eq("id", user.id).select("id");
      if (error) throw error;
      if (!data.length) {
        const { error: insertError } = await supabase
          .from("profiles")
          .insert({ id: user.id, email: user.email ?? "", ...changes });
        if (insertError) throw insertError;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
    onError: fail,
  });
};
