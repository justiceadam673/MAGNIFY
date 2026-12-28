/** King James Version, public domain. */
const VERSES = [
  { text: "O magnify the LORD with me, and let us exalt his name together.", ref: "Psalm 34:3" },
  { text: "Commit thy works unto the LORD, and thy thoughts shall be established.", ref: "Proverbs 16:3" },
  {
    text: "And let us not be weary in well doing: for in due season we shall reap, if we faint not.",
    ref: "Galatians 6:9",
  },
  { text: "He that is faithful in that which is least is faithful also in much.", ref: "Luke 16:10" },
  { text: "And whatsoever ye do, do it heartily, as to the Lord, and not unto men.", ref: "Colossians 3:23" },
  {
    text: "Honour the LORD with thy substance, and with the firstfruits of all thine increase.",
    ref: "Proverbs 3:9",
  },
  { text: "I press toward the mark for the prize of the high calling of God in Christ Jesus.", ref: "Philippians 3:14" },
];

export const verseOfTheDay = () => {
  const now = new Date();
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  return VERSES[dayNumber % VERSES.length];
};
