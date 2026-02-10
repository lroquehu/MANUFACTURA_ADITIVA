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

    private final String RUTA_BASE = "uploads/piezas/";

    public ArchivoPiezaServicio(ArchivoPiezaRepositorio archivoRepositorio,
                                PiezaRepositorio piezaRepositorio) {
        this.archivoRepositorio = archivoRepositorio;
        this.piezaRepositorio = piezaRepositorio;
    }

    public ArchivoPiezaDTO subirArchivo(Integer piezaId, MultipartFile archivo) throws IOException {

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
}
