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
    private final com.vitrina.cultural.repositorio.UsuarioRepositorio usuarioRepositorio;

    public PiezaServicio(PiezaRepositorio piezaRepositorio,
                         CategoriaRepositorio categoriaRepositorio,
                         com.vitrina.cultural.repositorio.UsuarioRepositorio usuarioRepositorio) {
        this.piezaRepositorio = piezaRepositorio;
        this.categoriaRepositorio = categoriaRepositorio;
        this.usuarioRepositorio = usuarioRepositorio;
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

        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        com.vitrina.cultural.modelo.entidad.Usuario usuario = usuarioRepositorio.findByNombreUsuario(username)
                .orElseThrow(() -> new RuntimeException("Usuario actual no encontrado en BD"));
        pieza.setCreadoPor(usuario.getId());

        Pieza guardada = piezaRepositorio.save(pieza);
        return convertirADTO(guardada);
    }

    public List<PiezaDTO> listar(String buscar) { // <--- Agregamos parámetro
        List<Pieza> resultados;

        if (buscar != null && !buscar.isEmpty()) {
            // Si el admin escribe algo, buscamos en TODO (Ocultos y Públicos)
            resultados = piezaRepositorio.findByNombreContainingIgnoreCase(buscar);
        } else {
            // Si no escribe nada, traemos todo el catálogo
            resultados = piezaRepositorio.findAll();
        }

        return resultados.stream()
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

    public List<PiezaDTO> listarPublicas(String busqueda, Integer categoriaId) {
        List<Pieza> resultados;
        String estado = "PUBLICADO";

        if (busqueda != null && !busqueda.isEmpty() && categoriaId != null) {
            // Filtrar por AMBOS
            resultados = piezaRepositorio.findByEstadoAndCategoriaIdAndNombreContainingIgnoreCase(estado, categoriaId, busqueda);
        } else if (categoriaId != null) {
            // Filtrar solo por CATEGORÍA
            resultados = piezaRepositorio.findByEstadoAndCategoriaId(estado, categoriaId);
        } else if (busqueda != null && !busqueda.isEmpty()) {
            // Filtrar solo por NOMBRE (BÚSQUEDA)
            resultados = piezaRepositorio.findByEstadoAndNombreContainingIgnoreCase(estado, busqueda);
        } else {
            // TRAER TODO (Como estaba antes)
            resultados = piezaRepositorio.findByEstado(estado);
        }

        return resultados.stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }
}
