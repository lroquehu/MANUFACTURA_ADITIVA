package com.vitrina.cultural.repositorio;

import com.vitrina.cultural.modelo.entidad.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoriaRepositorio extends JpaRepository<Categoria, Integer> {

    // Métodos personalizados irán aquí si los necesitas después
}
