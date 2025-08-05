import {Image, Pressable, StyleSheet, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import {
  Camera,
  Code,
  CodeScannerFrame,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import {ScanBtn} from '../UI/ScanBtn';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import rebootCamIcon from '../images/icon_reboot_cam.png';
import {observer} from 'mobx-react-lite';

const QRScan = observer(props => {
  const [history, setHistory] = useState('');
  const [snapActive, setSnapActive] = useState(false);
  const [scanFrame, setScanFrame] = useState<CodeScannerFrame>({
    height: 1,
    width: 1,
  });
  const device = useCameraDevice('back');

  const {hasPermission, requestPermission} = useCameraPermission();
  const [reboot, setReboot] = useState(true);
  useEffect(() => {
    requestPermission();
  }, [hasPermission]);

  const [codeCollections, setCodeCollections] = useState([]);

  useEffect(() => {
    setCodeCollections([]);
  }, []);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'data-matrix', 'code-128'],
    onCodeScanned: (codes: Code[], frame: CodeScannerFrame) => {
      if (!snapActive && !async_state.auto_camera) {
        return;
      }
      setScanFrame(frame);
      try {
        if (String(codes[0].value) === history) {
          return;
        }
        state.setParameters('dm', String(String(codes[0].value)));
        setHistory(String(codes[0].value));
        let dm_id = codes[0].value;
        console.log('codeScanner 1');
        const tail = String(codes[0].value.match(/.*/));
        console.log('codeScanner 2');
        if (String(codes[0].type) === 'data-matrix') {
          try {
            let dm_id_fnc1;
            const fnc1 = String(codes[0].value).match(/^./);
            if (
              String(fnc1).charCodeAt(0) === 29 ||
              String(fnc1).charCodeAt(0) === 232
            ) {
              dm_id_fnc1 = String(codes[0].value).replace(/^./, '');
            } else {
              dm_id_fnc1 = String(codes[0].value);
            }
            console.log('codeScanner 4');
            setScanBorder({
              x: codes[0].frame.x * (layoutCamDimesions.w / scanFrame.height),
              y: codes[0].frame.y * (layoutCamDimesions.h / scanFrame.width),
              w:
                codes[0].frame.width *
                (layoutCamDimesions.w / scanFrame.height),
              h:
                codes[0].frame.height *
                (layoutCamDimesions.w / scanFrame.height),
              visible: true,
            });
            if (!props.aggregat_check_print) {
              dm_id = dm_id_fnc1.replace(/(93.*)|(91.*)|(92.*)/g, '');
            }
            console.log(dm_id);
            const liderZeros = String(dm_id.match(/^00/));
            console.log('codeScanner 5');
            if (dm_id.length === 20 && liderZeros === null) {
              dm_id = dm_id.replace(/^00/, '');
            }
            if (codeCollections.includes(String(codes[0].value))) {
              props.scanFunc(dm_id, true);
              return state.writeScanMessage(
                `КМ "${dm_id}" - уже отсканирован!`,
              );
            } else {
              setCodeCollections([...codeCollections, String(codes[0].value)]);
            }

            props.scanFunc({
              dm: dm_id,
              tail: tail,
              all_dm: codes[0].value,
            });
            console.log('codeScanner 3', {
              dm: dm_id,
              tail: tail,
              all_dm: codes[0].value,
            });
          } catch (e) {
            console.error(e);
          }
        }
      } catch (e) {
        console.error(e);
      }
    },
  });

  const [scanBorder, setScanBorder] = useState({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    visible: false,
  });

  useEffect(() => {
    setTimeout(() => {
      setScanBorder({
        visible: false,
      });
    }, 200);
  }, [scanBorder.visible]);

  const pressSnap = async () => {
    setSnapActive(true);
  };
  const upSnap = async () => {
    setSnapActive(false);
  };

  const [layoutCamDimesions, setLayoutCamDimesions] = useState({});

  const camDimesions = layout => {
    const {x, y, width, height} = layout;
    setLayoutCamDimesions({
      x: x,
      y: y,
      w: width,
      h: height,
    });
  };

  const rebootRequestCamIn = () => {
    setReboot(false);
  };
  const rebootRequestCamOut = () => {
    state.visibleMessageServer(true, 'Камера перезагружается, подождите...');
    setReboot(true);
  };

  if (!async_state.scan_camera) {
    return;
  }
  if (device == null) {
    return;
  }

  if (hasPermission) {
    return (
      <View style={styles.camContainer}>
        <Pressable
          onPressIn={rebootRequestCamIn}
          onPressOut={rebootRequestCamOut}
          style={styles.rebootCam}>
          <Image style={styles.rebootIcon} source={rebootCamIcon} />
        </Pressable>
        {/* {state.appActive ? ( */}
        <>
          <View style={styles.cam}>
            {scanBorder.visible ? (
              <View
                style={{
                  position: 'absolute',
                  borderWidth: 2,
                  borderStyle: 'solid',
                  borderColor: props.color,
                  zIndex: 999,
                  overflow: 'hidden',
                  left: scanBorder.x - 5,
                  top: scanBorder.y - 5,
                  width: scanBorder.w + 10,
                  height: scanBorder.h + 10,
                }}></View>
            ) : (
              <></>
            )}

            <Camera
              onLayout={e => camDimesions(e.nativeEvent.layout)}
              style={styles.cam1}
              device={device}
              isActive={state.appActive}
              codeScanner={codeScanner}
            />
          </View>
          <View style={styles.childrenContainer}>{props.children}</View>
          {async_state.auto_camera === false ? (
            <ScanBtn
              press={snapActive}
              onPressIn={pressSnap}
              onPressOut={upSnap}
            />
          ) : (
            <></>
          )}
        </>
        {/* // ) : (
          // <></>
        // )} */}
      </View>
    );
  }
});

const styles = StyleSheet.create({
  cam: {
    width: '100%',
    position: 'absolute',
    height: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#b8b8b800',
  },
  cam1: {width: '100%', flex: 1},
  modalContainerScanning: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  camContainer: {
    position: 'relative',
    flex: 1,
    width: state.wDisplay,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#b8b8b800',
  },
  childrenContainer: {
    width: '90%',
  },
  rebootCam: {
    fontSize: 16,
    color: 'red',
    position: 'absolute',
    top: 2,
    right: 2,
    zIndex: 888,
    width: 26,
    height: 20,
    opacity: 0.5,
  },
  rebootIcon: {
    width: '100%',
    height: '100%',
  },
});

export default QRScan;
