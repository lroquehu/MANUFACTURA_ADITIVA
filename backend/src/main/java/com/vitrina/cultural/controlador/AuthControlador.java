package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.AuthResponseDTO;
import com.vitrina.cultural.modelo.dto.LoginDTO;
import com.vitrina.cultural.modelo.dto.RegistroUsuarioDTO;
import com.vitrina.cultural.modelo.entidad.Usuario;
import com.vitrina.cultural.repositorio.UsuarioRepositorio;
import com.vitrina.cultural.servicio.seguridad.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthControlador {

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final UsuarioRepositorio usuarioRepositorio;
    private final PasswordEncoder passwordEncoder;

    public AuthControlador(AuthenticationManager authenticationManager,
                           UserDetailsService userDetailsService,
                           JwtUtil jwtUtil,
                           UsuarioRepositorio usuarioRepositorio,
                           PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.usuarioRepositorio = usuarioRepositorio;
        this.passwordEncoder = passwordEncoder;
    }

    // Endpoint para crear el PRIMER usuario (sin esto no puedes entrar)
    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@RequestBody RegistroUsuarioDTO dto) {
        if (usuarioRepositorio.existsByNombreUsuario(dto.getUsername())) {
            return ResponseEntity.badRequest().body("El usuario ya existe");
        }

        Usuario nuevo = new Usuario();
        nuevo.setNombreUsuario(dto.getUsername());
        // ¡IMPORTANTE! Encriptamos la contraseña antes de guardarla
        nuevo.setContrasena(passwordEncoder.encode(dto.getPassword()));
        nuevo.setRol(dto.getRol());

        usuarioRepositorio.save(nuevo);
        return ResponseEntity.ok("Usuario registrado exitosamente");
    }

    // Endpoint para hacer LOGIN y obtener el Token
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO dto) {
        // 1. Autenticar (verifica usuario y contraseña)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.getUsername(), dto.getPassword())
        );

        // 2. Si pasa, cargamos los datos y generamos el token
        final UserDetails userDetails = userDetailsService.loadUserByUsername(dto.getUsername());
        final String jwt = jwtUtil.generateToken(userDetails);

        return ResponseEntity.ok(new AuthResponseDTO(jwt));
    }
}