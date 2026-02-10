package com.vitrina.cultural.modelo.dto;

public class ArchivoPiezaDTO {

    private Integer id;
    private String nombreArchivo;
    private String tipoArchivo;
    private String url;

    public ArchivoPiezaDTO() {
    }

    public ArchivoPiezaDTO(Integer id, String nombreArchivo, String tipoArchivo, String url) {
        this.id = id;
        this.nombreArchivo = nombreArchivo;
        this.tipoArchivo = tipoArchivo;
        this.url = url;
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

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }
}
