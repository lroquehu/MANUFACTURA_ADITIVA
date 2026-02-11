package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.PiezaCrearDTO;
import com.vitrina.cultural.modelo.dto.PiezaDTO;
import com.vitrina.cultural.servicio.PiezaServicio;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/piezas")
@CrossOrigin(origins = "*")
public class PiezaControlador {

    private final PiezaServicio piezaServicio;

    public PiezaControlador(PiezaServicio piezaServicio) {
        this.piezaServicio = piezaServicio;
    }

    @PostMapping
    public PiezaDTO crear(@RequestBody PiezaCrearDTO dto) {
        return piezaServicio.crear(dto);
    }

    @GetMapping
    public List<PiezaDTO> listar(@RequestParam(required = false) String buscar) {
        // Pasamos el parámetro al servicio
        return piezaServicio.listar(buscar);
    }

    @GetMapping("/{id}")
    public PiezaDTO obtenerPorId(@PathVariable Integer id) {
        return piezaServicio.obtenerPorId(id);
    }

    @PutMapping("/{id}")
    public PiezaDTO actualizar(
            @PathVariable Integer id,
            @RequestBody PiezaDTO dto) {

        return piezaServicio.actualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Integer id) {
        piezaServicio.eliminar(id);
    }

}
