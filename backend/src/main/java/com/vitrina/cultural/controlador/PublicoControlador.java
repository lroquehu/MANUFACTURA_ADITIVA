package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.ArchivoPiezaDTO;
import com.vitrina.cultural.modelo.dto.CategoriaDTO;
import com.vitrina.cultural.modelo.dto.PiezaDTO;
import com.vitrina.cultural.servicio.ArchivoPiezaServicio;
import com.vitrina.cultural.servicio.CategoriaServicio;
import com.vitrina.cultural.servicio.PiezaServicio;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "*")
public class PublicoControlador {

    private final PiezaServicio piezaServicio;
    private final CategoriaServicio categoriaServicio;
    private final ArchivoPiezaServicio archivoPiezaServicio;

    // Inyectamos todos los servicios necesarios
    public PublicoControlador(PiezaServicio piezaServicio,
                              CategoriaServicio categoriaServicio,
                              ArchivoPiezaServicio archivoPiezaServicio) {
        this.piezaServicio = piezaServicio;
        this.categoriaServicio = categoriaServicio;
        this.archivoPiezaServicio = archivoPiezaServicio;
    }

    // --- PIEZAS ---

    // 1. Listar solo las piezas PÚBLICAS (Ya lo tenías, se mantiene igual)
    @GetMapping("/piezas")
    public List<PiezaDTO> listarPiezasPublicas(
            @RequestParam(required = false) String buscar,
            @RequestParam(required = false) Integer categoriaId
    ) {
        // Llamamos al método actualizado del servicio
        return piezaServicio.listarPublicas(buscar, categoriaId);
    }

    // 2. Ver detalle de una pieza por ID (NUEVO)
    @GetMapping("/piezas/{id}")
    public PiezaDTO obtenerPiezaPorId(@PathVariable Integer id) {
        PiezaDTO pieza = piezaServicio.obtenerPorId(id);

        // Validación de seguridad: Si no está publicada, simulamos que no existe o lanzamos error
        if (!"PUBLICADO".equalsIgnoreCase(pieza.getEstado())) {
            throw new RuntimeException("La pieza no está disponible públicamente.");
        }
        return pieza;
    }

    // --- ARCHIVOS (IMÁGENES / MODELOS 3D) ---

    // 3. Listar archivos de una pieza específica (NUEVO - Trasladado de la lógica de admin)
    @GetMapping("/piezas/{id}/archivos")
    public List<ArchivoPiezaDTO> listarArchivosDePieza(@PathVariable Integer id) {
        // Primero verificamos que la pieza sea pública para no exponer fotos de piezas ocultas
        PiezaDTO pieza = piezaServicio.obtenerPorId(id);
        if (!"PUBLICADO".equalsIgnoreCase(pieza.getEstado())) {
            throw new RuntimeException("No puedes ver archivos de una pieza oculta.");
        }

        return archivoPiezaServicio.listarPorPieza(id);
    }

    // --- CATEGORÍAS ---

    // 4. Listar todas las categorías (NUEVO - Para llenar menús o filtros en el frontend)
    @GetMapping("/categorias")
    public List<CategoriaDTO> listarCategorias() {
        return categoriaServicio.listarTodas();
    }

    // 5. Obtener una categoría por ID (NUEVO)
    @GetMapping("/categorias/{id}")
    public CategoriaDTO obtenerCategoriaPorId(@PathVariable Integer id) {
        return categoriaServicio.obtenerPorId(id);
    }
}