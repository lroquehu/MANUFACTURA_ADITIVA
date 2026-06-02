package com.vitrina.cultural.servicio;

import com.vitrina.cultural.modelo.dto.ArchivoPiezaDTO;
import com.vitrina.cultural.modelo.entidad.ArchivoPieza;
import com.vitrina.cultural.modelo.entidad.Pieza;
import com.vitrina.cultural.repositorio.ArchivoPiezaRepositorio;
import com.vitrina.cultural.repositorio.PiezaRepositorio;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;


@Service
public class ArchivoPiezaServicio {

    private final ArchivoPiezaRepositorio archivoRepositorio;
    private final PiezaRepositorio piezaRepositorio;
    private final com.vitrina.cultural.repositorio.UsuarioRepositorio usuarioRepositorio;

    private final String RUTA_BASE = "uploads/piezas/";

    public ArchivoPiezaServicio(ArchivoPiezaRepositorio archivoRepositorio,
                                PiezaRepositorio piezaRepositorio,com.vitrina.cultural.repositorio.UsuarioRepositorio usuarioRepositorio) {
        this.archivoRepositorio = archivoRepositorio;
        this.piezaRepositorio = piezaRepositorio;
        this.usuarioRepositorio = usuarioRepositorio;
    }

    public ArchivoPiezaDTO subirArchivo(Integer piezaId, MultipartFile archivo) throws IOException {

        String contentType = archivo.getContentType();
        if (contentType == null ||
                (!contentType.startsWith("image/") && !contentType.contains("model/") && !contentType.contains("application/octet-stream"))) {
            // Nota: application/octet-stream a veces se usa para .glb/.stl dependiendo del navegador
            throw new RuntimeException("Tipo de archivo no permitido. Solo imágenes y modelos 3D.");
        }

        Pieza pieza = piezaRepositorio.findById(piezaId)
                .orElseThrow(() -> new RuntimeException("Pieza no encontrada"));

        Path rutaBase = Paths.get(System.getProperty("user.dir"), "uploads", "piezas");

        Files.createDirectories(rutaBase);

        String nombreUnico = UUID.randomUUID() + "_" + archivo.getOriginalFilename();

        Path rutaArchivo = rutaBase.resolve(nombreUnico);

        archivo.transferTo(rutaArchivo.toFile());

        ArchivoPieza entidad = new ArchivoPieza();
        entidad.setNombreArchivo(nombreUnico);
        entidad.setTipoArchivo(archivo.getContentType());
        entidad.setRuta(rutaArchivo.toString());
        entidad.setPieza(pieza);

        entidad.setSubidoEn(java.time.LocalDateTime.now());
        entidad.setDescripcion("Subido desde Admin");

        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        com.vitrina.cultural.modelo.entidad.Usuario usuario = usuarioRepositorio.findByNombreUsuario(username)
                .orElseThrow(() -> new RuntimeException("Usuario actual no encontrado en BD"));
        entidad.setSubidoPor(usuario.getId());

        ArchivoPieza guardado = archivoRepositorio.save(entidad);

        return new ArchivoPiezaDTO(
                guardado.getId(),
                guardado.getNombreArchivo(),
                guardado.getTipoArchivo(),
                "/api/archivos/" + guardado.getId()
        );
    }

    public List<ArchivoPiezaDTO> listarPorPieza(Integer piezaId) {
        return archivoRepositorio.findByPiezaId(piezaId)
                .stream()
                .map(a -> new ArchivoPiezaDTO(
                        a.getId(),
                        a.getNombreArchivo(),
                        a.getTipoArchivo(),
                        "/api/archivos/" + a.getId()
                ))
                .collect(Collectors.toList());
    }

    public void eliminarArchivo(Integer archivoId) {

        ArchivoPieza archivo = archivoRepositorio.findById(archivoId)
                .orElseThrow(() -> new RuntimeException("Archivo no encontrado"));

        File archivoFisico = new File(archivo.getRuta());
        if (archivoFisico.exists()) {
            archivoFisico.delete();
        }

        archivoRepositorio.delete(archivo);
    }

    public ArchivoPiezaDTO actualizarDescripcion(Integer archivoId, String nuevaDescripcion) {
        ArchivoPieza archivo = archivoRepositorio.findById(archivoId)
                .orElseThrow(() -> new RuntimeException("Archivo no encontrado"));

        archivo.setDescripcion(nuevaDescripcion);
        ArchivoPieza guardado = archivoRepositorio.save(archivo);

        return new ArchivoPiezaDTO(guardado.getId(), guardado.getNombreArchivo(), guardado.getTipoArchivo(), "/api/archivos/" + guardado.getId());
    }

    // === NUEVOS MÉTODOS PARA DESCARGA Y RENDERIZADO (FLUTTER/WEB) ===

    // Método para obtener la entidad interna por ID (lo requiere el controlador)
    public ArchivoPieza obtenerEntidadPorId(Integer id) {
        return archivoRepositorio.findById(id)
                .orElseThrow(() -> new RuntimeException("Archivo no encontrado en la base de datos con ID: " + id));
    }

    // Método para leer el archivo del disco y cargarlo como un Recurso binario accesible
    public org.springframework.core.io.Resource cargarComoRecurso(String rutaString) {
        try {
            Path ruta = Paths.get(rutaString);
            org.springframework.core.io.Resource recurso = new org.springframework.core.io.UrlResource(ruta.toUri());
            
            if (recurso.exists() || recurso.isReadable()) {
                return recurso;
            } else {
                throw new RuntimeException("No se puede leer el archivo físico en la ruta: " + rutaString);
            }
        } catch (java.net.MalformedURLException e) {
            throw new RuntimeException("Error en el formato de la ruta del archivo: " + e.getMessage());
        }
    }
}
