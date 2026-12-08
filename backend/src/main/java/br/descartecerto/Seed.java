package br.descartecerto;

import br.descartecerto.PontoColeta.Status;
import br.descartecerto.PontoColeta.TipoResiduo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

import static br.descartecerto.PontoColeta.TipoResiduo.*;

/** Popula o banco com pontos FICTÍCIOS aprovados quando ele está vazio. */
@Component
public class Seed implements CommandLineRunner {

    private final PontoColetaRepository repositorio;

    public Seed(PontoColetaRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Override
    public void run(String... args) {
        if (repositorio.count() > 0) {
            return;
        }
        repositorio.saveAll(List.of(
                ponto("Ponto Verde Jardim Aurora", "Jardim Aurora", "Rua das Acácias, 120 - Vila Esperança",
                        -22.912, -43.232, Set.of(CELULARES, PILHAS_BATERIAS, CABOS), "Seg a sex, 8h às 17h"),
                ponto("Ecoponto Vale Sereno", "Vale Sereno", "Avenida dos Ipês, 455",
                        -22.884, -43.281, Set.of(COMPUTADORES, CABOS, ELETRODOMESTICOS), "Seg a sáb, 9h às 18h"),
                ponto("Centro Comunitário Recanto dos Pássaros", "Recanto dos Pássaros", "Rua Sabiá-Laranjeira, 32",
                        -22.851, -43.334, Set.of(PILHAS_BATERIAS, LAMPADAS), "Ter a sáb, 8h às 14h"),
                ponto("Coleta Bosque Azul", "Bosque Azul", "Travessa do Orvalho, 8",
                        -22.957, -43.371, Set.of(CELULARES, COMPUTADORES), "Seg a sex, 10h às 19h"),
                ponto("Ponto Morada do Sol", "Morada do Sol", "Rua Girassol Dourado, 210",
                        -22.881, -43.452, Set.of(ELETRODOMESTICOS, CABOS, LAMPADAS), "Sáb, 8h às 12h"),
                ponto("Estação Reciclar Campo Florido", "Campo Florido", "Avenida Primavera Eterna, 1.020",
                        -22.903, -43.553, Set.of(CELULARES, PILHAS_BATERIAS, COMPUTADORES, CABOS), "Seg a sex, 7h às 16h"),
                ponto("Ponto Verde Vila Harmonia", "Vila Harmonia", "Rua dos Cata-Ventos, 77",
                        -22.918, -43.648, Set.of(PILHAS_BATERIAS, LAMPADAS, CABOS), "Qua a dom, 9h às 15h"),
                ponto("Ecoponto Alto da Colina", "Alto da Colina", "Estrada do Mirante Verde, 3.400",
                        -22.927, -43.482, Set.of(ELETRODOMESTICOS, COMPUTADORES), "Seg a sex, 8h às 17h"),
                ponto("Coleta Solidária Parque das Garças", "Parque das Garças", "Rua Garça-Branca, 150",
                        -22.763, -43.448, Set.of(CELULARES, CABOS), "Seg a sáb, 8h às 18h"),
                ponto("Ponto Nova Aurora", "Nova Aurora", "Avenida Horizonte Claro, 600",
                        -22.784, -43.312, Set.of(PILHAS_BATERIAS, LAMPADAS, ELETRODOMESTICOS), "Seg a sex, 9h às 17h"),
                ponto("Ecoponto Serra Mansa", "Serra Mansa", "Rua da Neblina, 45",
                        -22.651, -43.043, Set.of(COMPUTADORES, CELULARES, CABOS), "Sáb e dom, 9h às 13h"),
                ponto("Estação Verde Recanto dos Ipês", "Recanto dos Ipês", "Rua Ipê-Amarelo, 300",
                        -22.903, -43.104, Set.of(CELULARES, PILHAS_BATERIAS, LAMPADAS), "Seg a sex, 8h às 18h"),
                ponto("Ponto Lagoa Serena", "Lagoa Serena", "Avenida das Marrecas, 1.180",
                        -22.832, -43.051, Set.of(ELETRODOMESTICOS, CABOS), "Ter a sáb, 10h às 16h"),
                ponto("Coleta Jardim das Hortênsias", "Jardim das Hortênsias", "Rua Hortênsia Azul, 22",
                        -22.881, -42.982, Set.of(COMPUTADORES, PILHAS_BATERIAS), "Seg a sex, 8h às 17h"),
                ponto("Ecoponto Campos do Amanhecer", "Campos do Amanhecer", "Estrada da Aurora Boreal, 890",
                        -22.746, -42.861, Set.of(CELULARES, COMPUTADORES, ELETRODOMESTICOS, CABOS, LAMPADAS, PILHAS_BATERIAS),
                        "Seg a sáb, 7h às 19h")
        ));
    }

    private static PontoColeta ponto(String nome, String bairro, String endereco, double lat, double lng,
                                     Set<TipoResiduo> tipos, String horario) {
        return new PontoColeta(nome, bairro, endereco, lat, lng, tipos, horario, Status.APROVADO);
    }
}
