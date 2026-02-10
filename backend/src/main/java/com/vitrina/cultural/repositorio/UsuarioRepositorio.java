package com.vitrina.cultural.repositorio;

import com.vitrina.cultural.modelo.entidad.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepositorio extends JpaRepository<Usuario, Integer> {
    // Método para buscar usuarios por su nombre (login)
    Optional<Usuario> findByNombreUsuario(String nombreUsuario);

    // Método para verificar si un usuario ya existe (registro)
    Boolean existsByNombreUsuario(String nombreUsuario);
}