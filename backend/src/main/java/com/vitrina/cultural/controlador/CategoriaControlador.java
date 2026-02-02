package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.CategoriaCrearDTO;
import com.vitrina.cultural.modelo.dto.CategoriaDTO;
import com.vitrina.cultural.servicio.CategoriaServicio;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/categorias")
@CrossOrigin(origins = "*")
public class CategoriaControlador {

    private final CategoriaServicio categoriaServicio;

    public CategoriaControlador(CategoriaServicio categoriaServicio) {
        this.categoriaServicio = categoriaServicio;
    }

    @GetMapping
    public List<CategoriaDTO> listar() {
        return categoriaServicio.listarTodas();
    }

    @PostMapping
    public CategoriaDTO crear(@RequestBody CategoriaDTO dto) {
        return categoriaServicio.crear(dto);
    }

    @GetMapping("/{id}")
    public CategoriaDTO obtenerPorId(@PathVariable Integer id) {
        return categoriaServicio.obtenerPorId(id);
    }

    @PutMapping("/{id}")
    public CategoriaDTO actualizar(
            @PathVariable Integer id,
            @RequestBody CategoriaCrearDTO dto) {
        return categoriaServicio.actualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Integer id) {
        categoriaServicio.eliminar(id);
    }

}
