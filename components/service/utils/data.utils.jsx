class dataUtils {
  cloneStucture = (data, func) => {
    const newData = data.map(d => {
      return d;
    });
    func(newData);
  };

  isDateValid = (startDate, daysToLive) => {
    const start = new Date(startDate);
    const expirationDate = new Date(
      start.getTime() + daysToLive * 24 * 60 * 60 * 1000,
    );
    const now = new Date();
    console.log(
      '!isDateValid',
      startDate,
      daysToLive,
      start.toISOString(), // Выведет строку формата ISO
      now.toISOString(), // Выведет строку формата ISO
      expirationDate.toISOString(),
      expirationDate > now,
    );
    return expirationDate > now;
  };
}

export default new dataUtils();
