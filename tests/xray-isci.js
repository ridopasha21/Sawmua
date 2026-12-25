// xray.test.js için bavul kuran iş parçacığı.
import { parentPort } from 'node:worker_threads';
import { bavulKur, tohumla } from '../modules/xray-bavul.js';

parentPort.on('message', async ([seviye, i]) => parentPort.postMessage([seviye, i, await bavulKur(seviye, { r: tohumla((i + 1) * 97) })]));
