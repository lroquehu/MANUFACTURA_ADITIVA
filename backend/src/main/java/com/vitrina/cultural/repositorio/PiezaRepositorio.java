package com.vitrina.cultural.repositorio;

import com.vitrina.cultural.modelo.entidad.Pieza;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PiezaRepositorio extends JpaRepository<Pieza, Integer> {

    List<Pieza> findByCategoriaId(Integer categoriaId);
    long countByEstado(String estado);
    List<Pieza> findByEstado(String estado);
}
