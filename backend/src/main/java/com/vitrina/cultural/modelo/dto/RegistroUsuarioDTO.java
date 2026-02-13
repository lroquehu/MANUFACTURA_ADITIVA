package com.vitrina.cultural.modelo.dto;

public class RegistroUsuarioDTO {
    private String username;
    private String password;
    private String rol; // "ADMIN" o "EDITOR"

    // Getters y Setters
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }
}