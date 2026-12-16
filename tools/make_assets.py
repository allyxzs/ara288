#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (PIL) refletindo a UI
grafite âmbar do ARA 288: selo circular, pílulas e barras por contexto."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTE_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

BG = (23, 21, 18)
CARTAO = (38, 33, 26)
AMBAR = (245, 185, 66)
AMBAR_ESC = (185, 122, 30)
CREME = (240, 231, 211)
MUDO = (169, 159, 138)
TRILHO = (43, 38, 32)

CONTEXTOS = [("qualidade", 4, 5.00), ("atendimento", 3, 4.33),
             ("prazo", 3, 4.33), ("preço", 2, 4.00)]


def fonte(tamanho, bold=False):
    return ImageFont.truetype(FONTE_B if bold else FONTE, tamanho)


def estrela(d, cx, cy, r, cor):
    pontos = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        raio = r if i % 2 == 0 else r * 0.45
        pontos.append((cx + raio * math.cos(ang), cy + raio * math.sin(ang)))
    d.polygon(pontos, fill=cor)


def desenhar(progresso=1.0, nota=None):
    img = Image.new("RGB", (1200, 750), BG)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([760, -320, 1400, 260], fill=(74, 53, 16, 110))
    d.text((48, 38), "ARA 288", font=fonte(38, True), fill=AMBAR)
    d.text((252, 38), "· Reputação & Confiança", font=fonte(38, True), fill=CREME)
    d.text((48, 88), "Avaliações justas e histórico confiável — 127.0.0.1:2880",
           font=fonte(20), fill=MUDO)
    # pílulas de navegação
    d.rounded_rectangle([820, 40, 1152, 92], 26, fill=(255, 255, 255, 14),
                        outline=(245, 185, 66, 90), width=2)
    d.rounded_rectangle([830, 48, 940, 84], 18, fill=AMBAR)
    d.text((852, 55), "Resumo", font=fonte(18, True), fill=(36, 26, 5))
    d.text((962, 55), "Recentes", font=fonte(18), fill=CREME)
    # cartão do selo
    d.rounded_rectangle([48, 140, 428, 690], 28, fill=CARTAO,
                        outline=(245, 185, 66, 70), width=2)
    cx, cy, r = 238, 360, 128
    for i in range(0, 360, 6):
        a = math.radians(i)
        d.ellipse([cx + (r + 14) * math.cos(a) - 2, cy + (r + 14) * math.sin(a) - 2,
                   cx + (r + 14) * math.cos(a) + 2, cy + (r + 14) * math.sin(a) + 2],
                  fill=(245, 185, 66, 130))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(33, 27, 18),
              outline=AMBAR, width=5)
    valor = 4.31 if nota is None else nota
    texto = f"{valor:.2f}".replace(".", ",")
    d.text((cx, cy - 44), texto, font=fonte(72, True), fill=AMBAR, anchor="mm")
    d.text((cx, cy + 26), "SELO PRATA", font=fonte(21, True), fill=(255, 225, 161), anchor="mm")
    d.text((cx, cy + 58), "confiança 85/100", font=fonte(18), fill=MUDO, anchor="mm")
    for i in range(5):
        estrela(d, 158 + i * 40, 548, 16, AMBAR if i < 4 else (90, 80, 60))
    d.text((cx, 600), "Ateliê Aurora (fictício)", font=fonte(21, True), fill=CREME, anchor="mm")
    d.text((cx, 634), "12 avaliações · 10 verificadas", font=fonte(17), fill=MUDO, anchor="mm")
    # cartão de contextos
    d.rounded_rectangle([456, 140, 1152, 690], 28, fill=CARTAO,
                        outline=(245, 185, 66, 70), width=2)
    d.text((492, 168), "Média por contexto", font=fonte(26, True), fill=CREME)
    y = 224
    for nome, total, media in CONTEXTOS:
        d.text((492, y), f"{nome} · {total}", font=fonte(20), fill=CREME)
        d.text((1116, y), f"{media:.2f}", font=fonte(20, True), fill=AMBAR, anchor="ra")
        d.rounded_rectangle([492, y + 32, 1116, y + 52], 10, fill=TRILHO)
        largura = int((1116 - 492) * (media / 5) * progresso)
        if largura > 20:
            d.rounded_rectangle([492, y + 32, 492 + largura, y + 52], 10, fill=AMBAR)
            d.rounded_rectangle([492, y + 32, 492 + largura // 2, y + 52], 10, fill=AMBAR_ESC)
        y += 84
    d.rounded_rectangle([492, y + 6, 1116, y + 66], 14, fill=(127, 176, 105, 36))
    d.rectangle([492, y + 6, 498, y + 66], fill=(127, 176, 105))
    d.text((518, y + 22), "Nenhum sinal de manipulação neste histórico.",
           font=fonte(19), fill=CREME)
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    desenhar().save(os.path.join(assets, "print.png"))
    quadros = []
    for i in range(18):
        p = (i + 1) / 18
        suave = 1 - (1 - p) ** 3
        quadros.append(desenhar(suave, nota=3.60 + (4.31 - 3.60) * suave)
                       .resize((800, 500)))
    quadros += [quadros[-1]] * 6
    quadros[0].save(os.path.join(assets, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=110, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
