class dataUtils {
  cloneStucture = (data, func) => {
    const newData = data.map(d => {
      return d;
    });
    func(newData);
  };

  isDateValid = (startDate, daysToLive) => {
    if (!startDate || daysToLive == null || Number.isNaN(Number(daysToLive))) {
      console.warn(
        'isDateValid: пропуск проверки — нет даты эмиссии или срока жизни',
        startDate,
        daysToLive,
      );
      return true;
    }
    const start = new Date(startDate);
    if (Number.isNaN(start.getTime())) {
      console.warn('isDateValid: пропуск проверки — некорректная дата', startDate);
      return true;
    }
    const expirationDate = new Date(
      start.getTime() + daysToLive * 24 * 60 * 60 * 1000,
    );
    const now = new Date();
    console.log(
      '!isDateValid',
      startDate,
      daysToLive,
      start.toISOString(),
      now.toISOString(),
      expirationDate.toISOString(),
      expirationDate > now,
    );
    return expirationDate > now;
  };
}

export default new dataUtils();
