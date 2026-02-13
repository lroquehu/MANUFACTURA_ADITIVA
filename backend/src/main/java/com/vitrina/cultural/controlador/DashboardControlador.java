package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.DashboardDTO;
import com.vitrina.cultural.servicio.DashboardServicio;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = "*")
public class DashboardControlador {

    private final DashboardServicio dashboardServicio;

    public DashboardControlador(DashboardServicio dashboardServicio) {
        this.dashboardServicio = dashboardServicio;
    }

    @GetMapping("/resumen")
    public DashboardDTO obtenerResumen() {
        return dashboardServicio.obtenerResumen();
    }
}