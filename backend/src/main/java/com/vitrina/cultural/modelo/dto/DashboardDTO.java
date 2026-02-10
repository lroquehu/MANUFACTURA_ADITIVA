package com.vitrina.cultural.modelo.dto;

public class DashboardDTO {
    private long totalPiezas;
    private long piezasPublicadas;
    private long piezasOcultas;
    private long totalCategorias;

    public DashboardDTO(long totalPiezas, long piezasPublicadas, long piezasOcultas, long totalCategorias) {
        this.totalPiezas = totalPiezas;
        this.piezasPublicadas = piezasPublicadas;
        this.piezasOcultas = piezasOcultas;
        this.totalCategorias = totalCategorias;
    }

    // Getters
    public long getTotalPiezas() { return totalPiezas; }
    public long getPiezasPublicadas() { return piezasPublicadas; }
    public long getPiezasOcultas() { return piezasOcultas; }
    public long getTotalCategorias() { return totalCategorias; }
}