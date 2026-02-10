package com.vitrina.cultural.servicio;

import com.vitrina.cultural.modelo.dto.DashboardDTO;
import com.vitrina.cultural.repositorio.CategoriaRepositorio;
import com.vitrina.cultural.repositorio.PiezaRepositorio;
import org.springframework.stereotype.Service;

@Service
public class DashboardServicio {

    private final PiezaRepositorio piezaRepositorio;
    private final CategoriaRepositorio categoriaRepositorio;

    public DashboardServicio(PiezaRepositorio piezaRepositorio, CategoriaRepositorio categoriaRepositorio) {
        this.piezaRepositorio = piezaRepositorio;
        this.categoriaRepositorio = categoriaRepositorio;
    }

    public DashboardDTO obtenerResumen() {
        long totalPiezas = piezaRepositorio.count();
        long publicadas = piezaRepositorio.countByEstado("PUBLICADO");
        long ocultas = piezaRepositorio.countByEstado("OCULTO");
        long totalCategorias = categoriaRepositorio.count();

        // Nota: Si la suma de publicadas + ocultas no da el total (porque hay estados nulos antiguos),
        // el totalPiezas sigue siendo la verdad absoluta.

        return new DashboardDTO(totalPiezas, publicadas, ocultas, totalCategorias);
    }
}