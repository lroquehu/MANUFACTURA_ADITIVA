package com.vitrina.cultural.modelo.dto;

public class CategoriaCrearDTO {

    private String nombre;
    private String descripcion;

    public CategoriaCrearDTO() {
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }
}
