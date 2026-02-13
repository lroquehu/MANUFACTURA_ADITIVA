package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.ArchivoPiezaDTO;
import com.vitrina.cultural.servicio.ArchivoPiezaServicio;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/admin/piezas")
@CrossOrigin(origins = "*")
public class ArchivoPiezaControlador {

    private final ArchivoPiezaServicio archivoServicio;

    public ArchivoPiezaControlador(ArchivoPiezaServicio archivoServicio) {
        this.archivoServicio = archivoServicio;
    }

    @PostMapping("/{piezaId}/archivos")
    public ArchivoPiezaDTO subirArchivo(
            @PathVariable Integer piezaId,
            @RequestParam("archivo") MultipartFile archivo
    ) throws IOException {
        return archivoServicio.subirArchivo(piezaId, archivo);
    }

    @GetMapping("/{piezaId}/archivos")
    public List<ArchivoPiezaDTO> listarArchivos(@PathVariable Integer piezaId) {
        return archivoServicio.listarPorPieza(piezaId);
    }

    @DeleteMapping("/archivos/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        archivoServicio.eliminarArchivo(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/archivos/{id}")
    public ArchivoPiezaDTO actualizarInfo(@PathVariable Integer id, @RequestBody String descripcion) {
        return archivoServicio.actualizarDescripcion(id, descripcion);
    }
}
