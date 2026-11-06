/**
 * @file 05-source/shared/schemas/src/api/remote/index.ts
 * @purpose Barrel hợp đồng phone-remote
 * @exports createRemoteRoomContract, joinRemoteRoomContract, approveRemoteContract, sendRemoteContract, closeRemoteRoomContract
 * @reuses -
 * @standards TS-07, CC-01
 * @change openspec/changes/phone-remote
 */
export { approveRemoteContract } from "./approve-remote.contract";
export { closeRemoteRoomContract } from "./close-remote-room.contract";
export { createRemoteRoomContract } from "./create-remote-room.contract";
export { joinRemoteRoomContract } from "./join-remote-room.contract";
export { sendRemoteContract } from "./send-remote.contract";
