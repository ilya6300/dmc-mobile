import axios from 'axios';

class apiRequest1c {
  getAllDocunets = async () => {
    const res = await axios('http://10.76.10.143/ut11/hs/DMC_Document', {
      headers: {
        Authorization: 'Basic RE1DOjUwNGR5YmVM',
      },
      //   data: data,
    });
    console.log(res);
  };
}
export default new apiRequest1c();
