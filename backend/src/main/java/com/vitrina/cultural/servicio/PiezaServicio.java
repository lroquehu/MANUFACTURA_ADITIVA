package com.vitrina.cultural.servicio;

import com.vitrina.cultural.modelo.dto.PiezaCrearDTO;
import com.vitrina.cultural.modelo.dto.PiezaDTO;
import com.vitrina.cultural.modelo.entidad.Categoria;
import com.vitrina.cultural.modelo.entidad.Pieza;
import com.vitrina.cultural.repositorio.CategoriaRepositorio;
import com.vitrina.cultural.repositorio.PiezaRepositorio;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PiezaServicio {

    private final PiezaRepositorio piezaRepositorio;
    private final CategoriaRepositorio categoriaRepositorio;

    public PiezaServicio(PiezaRepositorio piezaRepositorio,
                         CategoriaRepositorio categoriaRepositorio) {
        this.piezaRepositorio = piezaRepositorio;
        this.categoriaRepositorio = categoriaRepositorio;
    }

    public PiezaDTO crear(PiezaCrearDTO dto) {
        Categoria categoria = categoriaRepositorio.findById(dto.getCategoriaId())
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));

        Pieza pieza = new Pieza();
        pieza.setNombre(dto.getNombre());
        pieza.setDescripcion(dto.getDescripcion());
        pieza.setCategoria(categoria);
        pieza.setCreadoEn(LocalDateTime.now());

        pieza.setEstado(dto.getEstado() != null ? dto.getEstado() : "OCULTO");

        Pieza guardada = piezaRepositorio.save(pieza);
        return convertirADTO(guardada);
    }

    public List<PiezaDTO> listar() {
        return piezaRepositorio.findAll()
                .stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }

    private PiezaDTO convertirADTO(Pieza pieza) {
        return new PiezaDTO(
                pieza.getId(),
                pieza.getNombre(),
                pieza.getDescripcion(),
                pieza.getCategoria().getId(),
                pieza.getCategoria().getNombre(),
                pieza.getEstado()
        );
    }

    public PiezaDTO obtenerPorId(Integer id) {
        Pieza pieza = piezaRepositorio.findById(id)
                .orElseThrow(() -> new RuntimeException("Pieza no encontrada"));

        return convertirADTO(pieza);
    }

    public PiezaDTO actualizar(Integer id, PiezaDTO dto) {

        Pieza pieza = piezaRepositorio.findById(id)
                .orElseThrow(() -> new RuntimeException("Pieza no encontrada"));

        pieza.setNombre(dto.getNombre());
        pieza.setDescripcion(dto.getDescripcion());

        if (dto.getEstado() != null) {
            pieza.setEstado(dto.getEstado());
        }

        if (dto.getCategoriaId() != null) {
            Categoria categoria = categoriaRepositorio.findById(dto.getCategoriaId())
                    .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));
            pieza.setCategoria(categoria);
        }

        Pieza actualizada = piezaRepositorio.save(pieza);
        return convertirADTO(actualizada);
    }

    public void eliminar(Integer id) {
        if (!piezaRepositorio.existsById(id)) {
            throw new RuntimeException("Pieza no encontrada");
        }
        piezaRepositorio.deleteById(id);
    }

    public List<PiezaDTO> listarPublicas() {
        return piezaRepositorio.findByEstado("PUBLICADO")
                .stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }
}
