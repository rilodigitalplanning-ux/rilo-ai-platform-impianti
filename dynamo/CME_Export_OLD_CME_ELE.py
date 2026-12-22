import clr
clr.AddReference('RevitAPI')
clr.AddReference('RevitServices')
from Autodesk.Revit.DB import FilteredElementCollector, BuiltInParameter, BuiltInCategory
from RevitServices.Persistence import DocumentManager

try:
    import openpyxl
    from openpyxl import Workbook
    HAS_OPENPYXL = True
except Exception:
    HAS_OPENPYXL = False

import os
import re

# ── Versione VECCHIA (progetti con parametri CME_ELE01..CME_ELE10) ───────────
# Legge i parametri di tipo CME_ELE01..CME_ELE10: coppie consecutive
#   CME_ELE01 = codice, CME_ELE02 = quantita' del codice,
#   CME_ELE03 = codice, CME_ELE04 = quantita' ... fino a CME_ELE09 / CME_ELE10.
# L'Excel esportato ha le colonne CME_ELE01..CME_ELE10, nello stesso formato che il
# CME Generator legge come "formato precedente".

# ── Janela de salvar arquivo ─────────────────────────────────────────────────
output_path = None

try:
    clr.AddReference("System.Windows.Forms")
    from System.Windows.Forms import SaveFileDialog, DialogResult

    dialog = SaveFileDialog()
    dialog.Title = "Salva abaco CME"
    dialog.Filter = "Excel Files (*.xlsx)|*.xlsx"
    dialog.DefaultExt = "xlsx"
    dialog.FileName = "CME_output"

    result = dialog.ShowDialog()

    if result == DialogResult.OK:
        output_path = dialog.FileName
    else:
        OUT = "Esportazione annullata dall'utente."

except Exception as e:
    OUT = "ERRO ao abrir janela de salvar: " + str(e)

# ── Continua so se o usuario escolheu um caminho ─────────────────────────────
if output_path:
    sheet_name = "BIM ON"        # dados extraidos do Revit
    sheet_off_name = "BIM OFF"   # aba vazia, so cabecalho, para itens inseridos a mao
    doc = DocumentManager.Instance.CurrentDBDocument

    target_categories = [
        BuiltInCategory.OST_ElectricalEquipment,
        BuiltInCategory.OST_ElectricalFixtures,
        BuiltInCategory.OST_LightingFixtures,
        BuiltInCategory.OST_LightingDevices,
        BuiltInCategory.OST_FireAlarmDevices,
        BuiltInCategory.OST_DataDevices,
        BuiltInCategory.OST_CommunicationDevices,
        BuiltInCategory.OST_SecurityDevices,
        BuiltInCategory.OST_NurseCallDevices,
        BuiltInCategory.OST_TelephoneDevices,
        BuiltInCategory.OST_CableTray,
        BuiltInCategory.OST_CableTrayFitting,
        BuiltInCategory.OST_Conduit,
        BuiltInCategory.OST_ConduitFitting,
        BuiltInCategory.OST_Wire,
        BuiltInCategory.OST_MechanicalEquipment,
        BuiltInCategory.OST_Sprinklers,
    ]

    # Parametros de tipo antigos: CME_ELE01 .. CME_ELE10 (codigo, quantidade, codigo, quantidade...)
    CME_ELE_COUNT = 10
    CME_PARAMS = ["CME_ELE{:02d}".format(i) for i in range(1, CME_ELE_COUNT + 1)]
    CME_COUNT = len(CME_PARAMS)   # 10 colunas

    def get_param_str(element, param_name):
        try:
            p = element.LookupParameter(param_name)
            if p and p.HasValue:
                v = p.AsString()
                if v is None:
                    v = p.AsValueString()
                return v.strip() if v else ""
        except:
            pass
        return ""

    def get_inst_or_type(elem, elem_type, param_name):
        # Procura primeiro na instancia, depois no tipo
        v = get_param_str(elem, param_name)
        if not v:
            v = get_param_str(elem_type, param_name)
        return v

    def get_type_name(elem_type):
        try:
            p = elem_type.get_Parameter(BuiltInParameter.SYMBOL_NAME_PARAM)
            if p and p.HasValue:
                return p.AsString() or ""
            p2 = elem_type.LookupParameter("Type Name")
            if p2 and p2.HasValue:
                return p2.AsString() or ""
        except:
            pass
        return ""

    # ── Ordenacao natural, com vazios no final ───────────────────────────────
    def natural_key(text):
        parts = re.split(r'(\d+)', text.lower())
        key = []
        for part in parts:
            if part == "":
                continue
            if part.isdigit():
                key.append((0, int(part), ""))
            else:
                key.append((1, 0, part))
        return tuple(key)

    def sort_part(text):
        # vazio vai para o final (1), preenchido primeiro (0)
        if not text:
            return (1, ())
        return (0, natural_key(text))

    all_elements = []
    for bic in target_categories:
        try:
            elems = FilteredElementCollector(doc)\
                .OfCategory(bic)\
                .WhereElementIsNotElementType()\
                .ToElements()
            all_elements.extend(elems)
        except:
            pass

    rows_dict = {}
    errors = []
    discarded_off = 0

    for elem in all_elements:
        try:
            type_id = elem.GetTypeId()
            if type_id is None:
                continue
            elem_type = doc.GetElement(type_id)
            if elem_type is None:
                continue

            # ── Filtro CME_ON-OFF: OFF = descarta ────────────────────────────
            on_off = get_inst_or_type(elem, elem_type, "CME_ON-OFF").upper().replace(" ", "")
            if on_off == "OFF":
                discarded_off += 1
                continue

            nome_tipo = get_type_name(elem_type)

            # WBS (instancia, ou tipo se vazio)
            wbs1 = get_inst_or_type(elem, elem_type, "RDP_WBS1")
            wbs2 = get_inst_or_type(elem, elem_type, "RDP_WBS2")
            wbs3 = get_inst_or_type(elem, elem_type, "RDP_WBS3")
            wbs4 = get_inst_or_type(elem, elem_type, "RDP_WBS4")

            # CME_CATEGORIE (parametro de TIPO)
            cme_cat = get_param_str(elem_type, "CME_CATEGORIE")

            # Parametros antigos CME_ELE01 .. CME_ELE10 do tipo
            cme_values = tuple(get_param_str(elem_type, p) for p in CME_PARAMS)

            rdp_um = get_param_str(elem_type, "RDP_UM").upper()

            if rdp_um == "M":
                length_val = 0.0
                try:
                    lp = elem.get_Parameter(BuiltInParameter.CURVE_ELEM_LENGTH)
                    if lp and lp.HasValue:
                        length_val = lp.AsDouble() * 0.3048
                    else:
                        lp2 = elem.LookupParameter("Length")
                        if lp2 and lp2.HasValue:
                            length_val = lp2.AsDouble() * 0.3048
                except:
                    pass
                quantity = length_val
                um = "M"
            else:
                quantity = 1.0
                um = "UN"

            # key: (wbs1, wbs2, wbs3, wbs4, cme_cat, nome_tipo, ele01..ele10, um)
            # indices:  0     1     2     3      4        5       6..15     16
            key = (wbs1, wbs2, wbs3, wbs4, cme_cat, nome_tipo) + cme_values + (um,)

            if key in rows_dict:
                rows_dict[key] += quantity
            else:
                rows_dict[key] = quantity

        except Exception as ex:
            errors.append(str(ex))
            continue

    # Ordem: WBS1 -> WBS2 -> WBS3 -> WBS4 -> CME_CATEGORIE -> Nome Tipo
    # Ordenacao natural; valores vazios vao para o final de cada nivel
    sorted_keys = sorted(
        rows_dict.keys(),
        key=lambda k: (
            sort_part(k[0]),   # WBS1
            sort_part(k[1]),   # WBS2
            sort_part(k[2]),   # WBS3
            sort_part(k[3]),   # WBS4
            sort_part(k[4]),   # CME_CATEGORIE
            sort_part(k[5])    # Nome tipo
        )
    )

    rows = []
    for k in sorted_keys:
        qty        = rows_dict[k]
        wbs1, wbs2, wbs3, wbs4 = k[0], k[1], k[2], k[3]
        cme_cat    = k[4]
        nome_tipo  = k[5]
        cme_values = list(k[6:6 + CME_COUNT])   # CME_ELE01 .. CME_ELE10
        um         = k[6 + CME_COUNT]

        if um == "M":
            qty = round(qty, 2)
        else:
            qty = int(round(qty))

        rows.append(
            [wbs1, wbs2, wbs3, wbs4, cme_cat, nome_tipo]
            + cme_values
            + [qty, um]
        )

    if not HAS_OPENPYXL:
        OUT = "ERRO: openpyxl nao encontrado."
    else:
        try:
            # Verifica se o arquivo esta aberto/bloqueado
            if os.path.exists(output_path):
                try:
                    os.rename(output_path, output_path)
                except OSError:
                    OUT = "ERRORE: il file e' aperto in Excel. Chiudilo e riesegui."
                    raise SystemExit

            wb = Workbook()
            ws = wb.active
            ws.title = sheet_name

            headers = (
                ["RDP_WBS1", "RDP_WBS2", "RDP_WBS3", "RDP_WBS4",
                 "CME_CATEGORIE", "Nome Tipo"]
                + CME_PARAMS
                + ["Quantita", "Unita misura"]
            )

            ws.append(headers)
            for row in rows:
                ws.append(row)

            # Aba BIM OFF: vazia, com o mesmo cabecalho da BIM ON
            ws_off = wb.create_sheet(sheet_off_name)
            ws_off.append(headers)

            wb.save(output_path)
            msg = "OK - {} righe esportate -> {}".format(len(rows), output_path)
            msg += " | {} elementi OFF scartati".format(discarded_off)
            if errors:
                msg += " | {} elementi ignorati".format(len(errors))
            OUT = msg
        except SystemExit:
            pass
        except Exception as e:
            OUT = "ERRO ao exportar: " + str(e)
