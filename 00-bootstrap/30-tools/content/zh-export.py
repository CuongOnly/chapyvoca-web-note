"""@purpose Xuất bảng NỘI DUNG SyncLearn (từ vựng, mẫu câu, ngữ pháp, bài đọc, hội thoại — không dữ liệu người dùng) ra JSON cho `pnpm content:zh`.
Chạy TRONG dự án OfficeSync+ (thư mục backend, bằng venv của nó): cấu hình kết nối do chính backend nạp — script không đọc/in bí mật.
Dùng: cd "C:/duan/OfficeSync+/backend" && .venv/Scripts/python.exe <đường dẫn tới tệp này> <thư mục ra>
Thư mục ra phải NGOÀI repo (bản xuất thô không commit); nên chạy bằng tài khoản DB chỉ-đọc.
@standards ADR-0015, SEC-11, SEC-23 (không in bí mật)"""
import asyncio, json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.path.insert(0, str(Path.cwd()))
from sqlalchemy import text  # noqa: E402
from src.core.database import AsyncSessionLocal, engine  # noqa: E402

OUT = Path(sys.argv[1])
TABLES = {
    "vocabulary": "select id, deck, source_id, hsk_level, lesson, word_type, chinese, pinyin, sino_vietnamese, meaning_vi, example, usage_context from synclearn_vocabulary order by id",
    "sentences": "select id, source_id, hsk_level, topic, chinese, pinyin, meaning_vi from synclearn_sentences order by id",
    "grammar": "select id, source_id, hsk_level, title, explanation_vi, examples from synclearn_grammar_points order by id",
    "readings": "select id, title_vi, hsk_level, passage_zh, passage_pinyin, translation_vi, vocab_glossary from synclearn_daily_readings order by id",
    "dialogues": "select id, level, dialogue_type, title_vi, topic, turns, vocab_analysis from synclearn_dialogues order by id",
}

async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    async with AsyncSessionLocal() as s:
        for name, sql in TABLES.items():
            rows = [dict(r._mapping) for r in (await s.execute(text(sql))).all()]
            (OUT / f"{name}.json").write_text(json.dumps(rows, ensure_ascii=False, default=str), encoding="utf-8")
            print(name, len(rows))
    await engine.dispose()

asyncio.run(main())
