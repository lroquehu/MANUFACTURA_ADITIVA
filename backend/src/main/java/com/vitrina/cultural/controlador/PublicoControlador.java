package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.PiezaDTO;
import com.vitrina.cultural.servicio.PiezaServicio;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public") // Ruta diferente a /admin
@CrossOrigin(origins = "*")
public class PublicoControlador {

    private final PiezaServicio piezaServicio;

    public PublicoControlador(PiezaServicio piezaServicio) {
        this.piezaServicio = piezaServicio;
    }

    // GET /api/public/piezas -> Solo trae las PUBLICADAS
    @GetMapping("/piezas")
    public List<PiezaDTO> listarPiezasPublicas() {
        return piezaServicio.listarPublicas();
    }

    // Aquí podrías agregar también métodos para ver una pieza individual,
    // pero validando que sea pública.
}