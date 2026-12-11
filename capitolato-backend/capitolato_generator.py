import base64
import io
import json
import urllib.request
from pathlib import Path

from docx.shared import Mm
from docxtpl import DocxTemplate, InlineImage


def carica_database_voci(path: str) -> list[dict]:
    """Loads the default voci database from a JSON file."""
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def valida_dati(dati: dict) -> tuple[bool, list[str]]:
    """Validates required input fields for Capitolato generation."""
    erros = []
    campos_obrigatorios = ["nome_progetto", "cliente", "codice_progetto", "voci_capitolato"]

    for campo in campos_obrigatorios:
        if campo not in dati:
            erros.append(f"Campo obrigatório '{campo}' ausente.")

    if "voci_capitolato" in dati and not isinstance(dati["voci_capitolato"], list):
        erros.append("O campo 'voci_capitolato' deve ser uma lista.")

    return len(erros) == 0, erros


def genera_capitolato(dati: dict, template_path: str) -> str:
    """Generates a Capitolato DOCX document from the given template and payload."""
    sucesso_validacao, erros = valida_dati(dati)
    if not sucesso_validacao:
        raise ValueError(f"Dados informados inválidos: {', '.join(erros)}")

    if not Path(template_path).exists():
        raise FileNotFoundError(f"Template '{template_path}' não encontrado.")

    doc = DocxTemplate(template_path)

    voci_ativas = []
    numero_base_sequencia = 1

    for voce in dati.get("voci_capitolato", []):
        if not voce.get("includi", False):
            continue

        nova_voce = voce.copy()
        nova_voce["numero_ordine"] = f"3.2.{numero_base_sequencia}"
        numero_base_sequencia += 1

        marcas = nova_voce.get("marche_riferimento", "")
        if (
            marcas
            and not marcas.lower().endswith("o simile")
            and not marcas.lower().endswith("o simile approvato")
            and "simile" not in marcas.lower()
        ):
            nova_voce["marche_riferimento"] = marcas + " o SIMILE"

        img_data = nova_voce.get("image", "")
        nova_voce["inline_image"] = ""
        if img_data:
            try:
                if img_data.startswith("http"):
                    req = urllib.request.Request(img_data, headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(req, timeout=5) as response:
                        img_stream = io.BytesIO(response.read())
                    nova_voce["inline_image"] = InlineImage(doc, img_stream, width=Mm(60))
                elif img_data.startswith("data:image"):
                    _, encoded = img_data.split(",", 1)
                    img_stream = io.BytesIO(base64.b64decode(encoded))
                    nova_voce["inline_image"] = InlineImage(doc, img_stream, width=Mm(60))
            except Exception as exc:
                print(f"Errore download image: {exc}")

        voci_ativas.append(nova_voce)

    context = dati.copy()
    context["voci_capitolato"] = voci_ativas

    if "codice_file" not in context:
        context["codice_file"] = (
            f"{context['codice_progetto']}-CT-ZZ-{str(context.get('revisione', '00')).zfill(2)}"
        )

    doc.render(context)

    nome_output = f"{context['codice_progetto']}_Rev{str(context.get('revisione', '00')).zfill(2)}.docx"
    doc.save(nome_output)

    return nome_output
