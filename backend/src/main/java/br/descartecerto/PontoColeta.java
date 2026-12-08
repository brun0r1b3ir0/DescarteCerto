package br.descartecerto;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.EnumSet;
import java.util.Set;

@Entity
public class PontoColeta {

    public enum Status { PENDENTE, APROVADO, REJEITADO }

    public enum TipoResiduo { CELULARES, COMPUTADORES, PILHAS_BATERIAS, ELETRODOMESTICOS, CABOS, LAMPADAS }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false, length = 80)
    private String bairro;

    @Column(nullable = false, length = 200)
    private String endereco;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @ElementCollection(fetch = FetchType.EAGER)
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo")
    private Set<TipoResiduo> tiposResiduo = EnumSet.noneOf(TipoResiduo.class);

    @Column(nullable = false, length = 100)
    private String horario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PENDENTE;

    @Column(nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    protected PontoColeta() {
    }

    public PontoColeta(String nome, String bairro, String endereco, double latitude, double longitude,
                       Set<TipoResiduo> tiposResiduo, String horario, Status status) {
        this.nome = nome;
        this.bairro = bairro;
        this.endereco = endereco;
        this.latitude = latitude;
        this.longitude = longitude;
        this.tiposResiduo = EnumSet.copyOf(tiposResiduo);
        this.horario = horario;
        this.status = status;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getBairro() { return bairro; }
    public String getEndereco() { return endereco; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Set<TipoResiduo> getTiposResiduo() { return tiposResiduo; }
    public String getHorario() { return horario; }
    public Status getStatus() { return status; }
    public Instant getCriadoEm() { return criadoEm; }

    public void setStatus(Status status) { this.status = status; }
}
