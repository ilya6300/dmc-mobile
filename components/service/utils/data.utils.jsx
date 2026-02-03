class dataUtils {
  cloneStucture = (data, func) => {
    const newData = data.map(d => {
      return d;
    });
    func(newData);
  };
}

export default new dataUtils();
