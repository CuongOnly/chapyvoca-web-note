/**
 * @file 05-source/frontend/content/src/zh/index.ts
 * @purpose Barrel riêng cho nội dung tiếng Trung (đường dẫn @classplay/content/zh — không kéo bộ đọc Excel vào chunk trang chủ)
 * @exports createZhPacks, ZhPacks, ZhLoadError, ZhFetch, ZH_PACK_BASE, ZhVocab, ZhVocabDetail, ZhPracticeExample, ZhSentence, ZhGrammar, ZhReading, toneless, matchesQuery, parseExamples, ZhExample, TOPIC_GROUPS, TopicGroupId, topicGroupOf, matchTopicGroup
 * @reuses ./load-pack, ./zh-model, ./text
 * @standards TS-07, PERFORMANCE §8 (chunk nhỏ)
 * @change openspec/changes/zh-content
 */
export { createZhPacks, ZH_PACK_BASE } from "./load-pack";
export type { PracticeKind, ZhFetch, ZhLoadError, ZhPacks } from "./load-pack";
export type { ZhGrammar, ZhPracticeExample, ZhReading, ZhSentence, ZhVocab, ZhVocabDetail, ZhWord } from "./zh-model";
export { MAX_WORD, segmentZh } from "./segment";
export type { ZhToken } from "./segment";
export { foldQuery, keyMatches, matchesQuery, parseExamples, searchKey, toneless } from "./text";
export type { ZhExample } from "./text";
export { matchTopicGroup, TOPIC_GROUPS, topicGroupOf } from "./topic-groups";
export type { TopicGroupId } from "./topic-groups";
