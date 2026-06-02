document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-calcular").addEventListener("click", calcularYDibujar);
    calcularYDibujar();
});

function calcularYDibujar() {

    // Lectura de datos
    const a = parseFloat(document.getElementById('val_a').value);
    const b = parseFloat(document.getElementById('val_b').value);
    const B = parseFloat(document.getElementById('val_B_base').value);
    const y = parseFloat(document.getElementById('val_y').value);
    const D = parseFloat(document.getElementById('val_D').value);

    // Validaciones
    if (isNaN(a) || isNaN(b) || isNaN(B) || isNaN(y) || isNaN(D)) {
        alert("Todos los campos deben tener un valor.");
        return;
    }

    if (a <= 0 || D <= 0) {
        alert("Los valores a y D deben ser mayores que cero.");
        return;
    }

    if (B < 0 || b < 0) {
        alert("Las dimensiones no pueden ser negativas.");
        return;
    }

    if (y < 0) {
        alert("El tirante no puede ser negativo.");
        return;
    }

    if (y > D) {
        alert("El tirante no puede ser mayor que el diámetro.");
        return;
    }

    const R = D / 2;
    const Z = b / a;

    // ==========================
    // CÁLCULOS HIDRÁULICOS
    // ==========================

    let A1 = 0.5 * Z * y * y;
    let P1 = y * Math.sqrt(1 + Z * Z);

    let A2 = B * y;
    let P2 = B;

    let A3 = 0;
    let A4 = 0;
    let P3 = 0;
    let P4 = 0;

    if (y <= R) {

        let angulo = Math.acos((R - y) / R);

        A3 = 0.5 * R * R *
             (2 * angulo - Math.sin(2 * angulo));

        P3 = 2 * angulo * R;

    } else {

        A3 = Math.PI * R * R / 4;
        P3 = Math.PI * R / 2;

        let ySuperior = y - R;

        let relacion = ySuperior / R;

        if (relacion > 1) relacion = 1;
        if (relacion < -1) relacion = -1;

        let angulo2 = Math.asin(relacion);

        let areaRectAux = R * ySuperior;

        let areaSegmentoAux =
            0.5 * R * R *
            (angulo2 - Math.sin(angulo2));

        A4 = areaRectAux - areaSegmentoAux;

        P4 = angulo2 * R;
    }

    const AreaTotal = A1 + A2 + A3 + A4;
    const PerimetroTotal = P1 + P2 + P3 + P4;

    const RadioHidraulico =
        PerimetroTotal > 0
        ? AreaTotal / PerimetroTotal
        : 0;

    // ==========================
    // RESULTADOS
    // ==========================

    document.getElementById('r_a1').innerText = A1.toFixed(4);
    document.getElementById('r_a2').innerText = A2.toFixed(4);
    document.getElementById('r_a3').innerText = A3.toFixed(4);
    document.getElementById('r_a4').innerText = A4.toFixed(4);

    document.getElementById('r_p1').innerText = P1.toFixed(4);
    document.getElementById('r_p2').innerText = P2.toFixed(4);
    document.getElementById('r_p3').innerText = P3.toFixed(4);
    document.getElementById('r_p4').innerText = P4.toFixed(4);

    document.getElementById('r_a_total').innerText =
        AreaTotal.toFixed(4);

    document.getElementById('r_p_total').innerText =
        PerimetroTotal.toFixed(4);

    const rhElement = document.getElementById('r_rh');

    if (rhElement) {
        rhElement.innerText =
            RadioHidraulico.toFixed(4);
    }

    // ==========================
    // DIBUJO DEL CANAL
    // ==========================

    const canvas =
        document.getElementById('canalCanvas');

    const ctx =
        canvas.getContext('2d');

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    const escala = 100;
    const offsetX = 150;
    const offsetY = 280;

    const pt1_talud_top = {
        x: offsetX - (Z * a * escala),
        y: offsetY - (a * escala)
    };

    const pt2_talud_bottom = {
        x: offsetX,
        y: offsetY
    };

    const pt3_base_derecha = {
        x: offsetX + (B * escala),
        y: offsetY
    };

    const pt4_centro_radio = {
        x: offsetX + (B * escala),
        y: offsetY - (R * escala)
    };

    // Agua

    ctx.fillStyle =
        'rgba(56,189,248,0.4)';

    ctx.strokeStyle =
        '#38bdf8';

    ctx.lineWidth = 2;

    ctx.beginPath();

    const aguaX =
        offsetX - (Z * y * escala);

    const aguaY =
        offsetY - (y * escala);

    ctx.moveTo(aguaX, aguaY);

    ctx.lineTo(
        pt2_talud_bottom.x,
        pt2_talud_bottom.y
    );

    ctx.lineTo(
        pt3_base_derecha.x,
        pt3_base_derecha.y
    );

    if (y <= R) {

        let angAgua =
            Math.acos((R - y) / R);

        ctx.arc(
            pt4_centro_radio.x,
            pt4_centro_radio.y,
            R * escala,
            Math.PI / 2,
            (Math.PI / 2) - angAgua,
            true
        );

    } else {

        ctx.arc(
            pt4_centro_radio.x,
            pt4_centro_radio.y,
            R * escala,
            Math.PI / 2,
            0,
            true
        );

        let ySup = y - R;

        let relacion = ySup / R;

        if (relacion > 1) relacion = 1;

        let angAgua2 =
            Math.asin(relacion);

        ctx.arc(
            pt4_centro_radio.x,
            pt4_centro_radio.y,
            R * escala,
            0,
            -angAgua2,
            true
        );
    }

    ctx.lineTo(aguaX, aguaY);

    ctx.fill();
    ctx.stroke();

    // Canal

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.moveTo(
        pt1_talud_top.x,
        pt1_talud_top.y
    );

    ctx.lineTo(
        pt2_talud_bottom.x,
        pt2_talud_bottom.y
    );

    ctx.lineTo(
        pt3_base_derecha.x,
        pt3_base_derecha.y
    );

    ctx.arc(
        pt4_centro_radio.x,
        pt4_centro_radio.y,
        R * escala,
        Math.PI / 2,
        -Math.PI / 2,
        true
    );

    ctx.stroke();

    // Líneas auxiliares

    ctx.strokeStyle =
        'rgba(148,163,184,0.4)';

    ctx.lineWidth = 1;

    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    ctx.lineTo(offsetX, pt1_talud_top.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(
        pt3_base_derecha.x,
        pt3_base_derecha.y
    );
    ctx.lineTo(
        pt3_base_derecha.x,
        pt1_talud_top.y
    );
    ctx.stroke();

    ctx.setLineDash([]);

    // Etiquetas

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px sans-serif';

    ctx.fillText(
        'A1',
        offsetX - (Z * y * escala) / 2,
        offsetY - 20
    );

    ctx.fillText(
        'A2',
        offsetX + (B * escala) / 2,
        offsetY - 20
    );

    ctx.fillText(
        'A3',
        pt3_base_derecha.x + 20,
        offsetY - 90
    );

    ctx.fillText(
        'A4',
        pt3_base_derecha.x + 20,
        offsetY - 40
    );

    // Datos visibles

    ctx.fillStyle = '#38bdf8';
    ctx.font = '12px sans-serif';

    ctx.fillText(`a = ${a}`, 20, 25);
    ctx.fillText(`b = ${b}`, 20, 45);
    ctx.fillText(`B = ${B} m`, 20, 65);
    ctx.fillText(`y = ${y} m`, 20, 85);
    ctx.fillText(`D = ${D} m`, 20, 105);
}