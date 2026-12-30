const createdTime = (item) => {
  const time = new Date(item.createdAt || 0).getTime();
  return Number.isFinite(time) ? time : 0;
};

export const sortCreatedItems = (items, sortOrder) => {
  const sorted = [...items];

  return sorted.sort((a, b) => {
    if (sortOrder === "name_az") {
      return (
        String(a.name || "").localeCompare(String(b.name || ""), undefined, {
          sensitivity: "base",
        }) || createdTime(b) - createdTime(a)
      );
    }

    if (sortOrder === "name_za") {
      return (
        String(b.name || "").localeCompare(String(a.name || ""), undefined, {
          sensitivity: "base",
        }) || createdTime(b) - createdTime(a)
      );
    }

    if (sortOrder === "oldest") {
      return createdTime(a) - createdTime(b);
    }

    return createdTime(b) - createdTime(a);
  });
};
