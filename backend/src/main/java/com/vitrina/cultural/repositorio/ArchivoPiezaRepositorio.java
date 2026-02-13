package com.vitrina.cultural.repositorio;

import com.vitrina.cultural.modelo.entidad.ArchivoPieza;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArchivoPiezaRepositorio extends JpaRepository<ArchivoPieza, Integer> {

    List<ArchivoPieza> findByPiezaId(Integer piezaId);
}
