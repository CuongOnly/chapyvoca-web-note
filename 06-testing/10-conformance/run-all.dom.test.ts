/**
 * @file 06-testing/10-conformance/run-all.dom.test.ts
 * @purpose Chạy bộ test hợp đồng (describeGameConformance) cho MỌI game đã đăng ký — game mới phải thêm vào đây trước khi review (rule 10)
 * @exports -
 * @reuses testing (describeGameConformance, pairsQuestion, mcqQuestion), các game (plugin mặc định)
 * @standards rule 4, rule 10, CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/testing-kit
 */
import { describeGameConformance, mcqQuestion, pairsQuestion } from "../../05-source/shared/testing/src/index";
import alchemistMatch from "../../05-source/frontend/games/alchemist-match/src/index";
import magicWheel from "../../05-source/frontend/games/magic-wheel/src/index";
import radarSpotlight from "../../05-source/frontend/games/radar-spotlight/src/index";
import pictureMatch from "../../05-source/frontend/games/picture-match/src/index";

describeGameConformance(magicWheel);
describeGameConformance(radarSpotlight);
describeGameConformance(alchemistMatch, { questions: [pairsQuestion(), mcqQuestion()] });
describeGameConformance(pictureMatch, { questions: [pairsQuestion(), mcqQuestion()] });
