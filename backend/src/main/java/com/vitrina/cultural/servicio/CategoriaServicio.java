package com.vitrina.cultural.servicio;

import com.vitrina.cultural.modelo.dto.CategoriaCrearDTO;
import com.vitrina.cultural.modelo.dto.CategoriaDTO;
import com.vitrina.cultural.modelo.entidad.Categoria;
import com.vitrina.cultural.repositorio.CategoriaRepositorio;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoriaServicio {

    private final CategoriaRepositorio categoriaRepositorio;
    private final com.vitrina.cultural.repositorio.PiezaRepositorio piezaRepositorio; // <--- INYECTAR ESTO

    public CategoriaServicio(CategoriaRepositorio categoriaRepositorio,
                             com.vitrina.cultural.repositorio.PiezaRepositorio piezaRepositorio) {
        this.categoriaRepositorio = categoriaRepositorio;
        this.piezaRepositorio = piezaRepositorio;
    }

    public List<CategoriaDTO> listarTodas() {
        return categoriaRepositorio.findAll()
                .stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }

    public CategoriaDTO crear(CategoriaDTO dto) {
        Categoria categoria = new Categoria();
        categoria.setNombre(dto.getNombre());
        categoria.setDescripcion(dto.getDescripcion());
        categoria.setCreadoEn(LocalDateTime.now());

        Categoria guardada = categoriaRepositorio.save(categoria);
        return convertirADTO(guardada);
    }

    private CategoriaDTO convertirADTO(Categoria categoria) {
        return new CategoriaDTO(
                categoria.getId(),
                categoria.getNombre(),
                categoria.getDescripcion()
        );
    }

    public CategoriaDTO obtenerPorId(Integer id) {
        Categoria categoria = categoriaRepositorio.findById(id)
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));
        return convertirADTO(categoria);
    }

    public CategoriaDTO actualizar(Integer id, CategoriaCrearDTO dto) {
        Categoria categoria = categoriaRepositorio.findById(id)
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));

        categoria.setNombre(dto.getNombre());
        categoria.setDescripcion(dto.getDescripcion());
        categoria.setActualizadoEn(LocalDateTime.now());

        Categoria actualizada = categoriaRepositorio.save(categoria);
        return convertirADTO(actualizada);
    }

    public void eliminar(Integer id) {
        if (!categoriaRepositorio.existsById(id)) {
            throw new RuntimeException("Categoría no encontrada");
        }

        // VALIDACIÓN DE SEGURIDAD
        long piezasAsociadas = piezaRepositorio.countByCategoriaId(id);
        if (piezasAsociadas > 0) {
            throw new RuntimeException("No se puede eliminar la categoría porque tiene " + piezasAsociadas + " piezas asociadas. Reasigna las piezas antes de borrar.");
        }

        categoriaRepositorio.deleteById(id);
    }

}
