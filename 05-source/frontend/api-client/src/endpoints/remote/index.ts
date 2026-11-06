/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/index.ts
 * @purpose Barrel lời gọi nhóm remote
 * @exports approveRemote, closeRemoteRoom, createRemoteRoom, joinRemoteRoom, sendRemote
 * @reuses -
 * @standards TS-07, CC-01
 * @change openspec/changes/phone-remote
 */
export { approveRemote } from "./approve-remote.api";
export { closeRemoteRoom } from "./close-remote-room.api";
export { createRemoteRoom } from "./create-remote-room.api";
export { joinRemoteRoom } from "./join-remote-room.api";
export { sendRemote } from "./send-remote.api";
export { openRemoteEvents, type RemoteStreamEvent } from "./remote-events";
