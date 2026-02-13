package com.vitrina.cultural.modelo.entidad;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "archivos_pieza")
public class ArchivoPieza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "nombre_archivo", nullable = false)
    private String nombreArchivo;

    @Column(name = "tipo_archivo", nullable = false)
    private String tipoArchivo;

    // Mapeamos explícitamente a "ruta_archivo" para coincidir con tu SQL
    @Column(name = "ruta_archivo", nullable = false)
    private String ruta;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "subido_en")
    private LocalDateTime subidoEn;

    // Opcional por ahora (hasta que tengas seguridad implementada)
    @Column(name = "subido_por")
    private Integer subidoPor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pieza_id", nullable = false)
    private Pieza pieza;

    public ArchivoPieza() {
    }

    // getters y setters
    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getNombreArchivo() {
        return nombreArchivo;
    }

    public void setNombreArchivo(String nombreArchivo) {
        this.nombreArchivo = nombreArchivo;
    }

    public String getTipoArchivo() {
        return tipoArchivo;
    }

    public void setTipoArchivo(String tipoArchivo) {
        this.tipoArchivo = tipoArchivo;
    }

    public String getRuta() {
        return ruta;
    }

    public void setRuta(String ruta) {
        this.ruta = ruta;
    }

    public String getDescripcion(){return descripcion;}

    public void setDescripcion(String descripcion){this.descripcion = descripcion;}

    public LocalDateTime getSubidoEn() {return subidoEn;}

    public void setSubidoEn(LocalDateTime subidoEn) {this.subidoEn = subidoEn;}

    public Integer getSubidoPor() {return subidoPor;}

    public void setSubidoPor(Integer subidoPor) {this.subidoPor = subidoPor;}

    public Pieza getPieza() {
        return pieza;
    }

    public void setPieza(Pieza pieza) {
        this.pieza = pieza;
    }
}
