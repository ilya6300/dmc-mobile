class filter {
  sortBA = (arr, name) => {
    return arr.sort((a, b) => {
      // Добавили return для возврата массива
      if (a[name] < b[name]) return 1;
      if (a[name] > b[name]) return -1;
      return 0;
    });
  };
}

export default new filter();
