/**
 * @file 05-source/frontend/app-classroom/src/features/remote-host/index.ts
 * @purpose Public surface của remote-host (máy chiếu làm chủ phòng điện thoại)
 * @exports RemoteHostCard, toRemoteState, createRemoteHost, RemoteHost, RemoteHostState
 * @reuses remote-host/view, remote-host/model
 * @standards TS-07, CC-01
 * @change openspec/changes/phone-remote
 */
export { createRemoteHost, type RemoteHost, type RemoteHostState } from "./model";
export { RemoteHostCard, toRemoteState } from "./view";
