import json
import os
import shutil
import tempfile
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from capitolato_generator import genera_capitolato

app = FastAPI(title="Capitolato Generator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _cleanup_dir(path: str) -> None:
    shutil.rmtree(path, ignore_errors=True)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/generate")
async def generate_document(
    template: UploadFile = File(...),
    dati: str = Form(...),
):
    try:
        dados = json.loads(dati)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid 'dati' JSON payload: {exc}")

    temp_folder = tempfile.mkdtemp(prefix="capitolato_")
    template_path = os.path.join(temp_folder, template.filename or "template.docx")

    with open(template_path, "wb") as f:
        f.write(await template.read())

    original_cwd = os.getcwd()
    try:
        os.chdir(temp_folder)
        output_filename = genera_capitolato(dados, template_path)
        output_full_path = os.path.join(temp_folder, output_filename)

        return FileResponse(
            path=output_full_path,
            filename=output_filename,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            background=BackgroundTask(_cleanup_dir, temp_folder),
        )
    except Exception as exc:
        _cleanup_dir(temp_folder)
        raise HTTPException(status_code=500, detail=f"Document generation error: {exc}")
    finally:
        os.chdir(original_cwd)


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("api:app", host="0.0.0.0", port=port, reload=False)
