class State {
  count_verification = 0;

  readCounterVerification = async count => {
    // ?
    this.count_verification = count;
  };

  countIncrementVerification = async () => {
    return (this.count_verification = this.count_verification + 1);
  };
}

export default new State();
