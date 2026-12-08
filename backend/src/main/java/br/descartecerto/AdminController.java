package br.descartecerto;

import br.descartecerto.PontoColeta.Status;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

@RestController
@RequestMapping("/api/admin/pontos")
public class AdminController {

    static final String HEADER_SENHA = "X-Admin-Senha";

    private final PontoColetaRepository repositorio;
    private final byte[] senha;

    public AdminController(PontoColetaRepository repositorio, @Value("${descarte.admin.senha}") String senha) {
        this.repositorio = repositorio;
        this.senha = senha.getBytes(StandardCharsets.UTF_8);
    }

    @GetMapping("/pendentes")
    public List<PontoColeta> pendentes(@RequestHeader(name = HEADER_SENHA, required = false) String senhaInformada) {
        exigirSenha(senhaInformada);
        return repositorio.findByStatusOrderByCriadoEmAsc(Status.PENDENTE);
    }

    @PatchMapping("/{id}/aprovar")
    @Transactional
    public PontoColeta aprovar(@PathVariable Long id, @RequestHeader(name = HEADER_SENHA, required = false) String senhaInformada) {
        return analisar(id, senhaInformada, Status.APROVADO);
    }

    @PatchMapping("/{id}/rejeitar")
    @Transactional
    public PontoColeta rejeitar(@PathVariable Long id, @RequestHeader(name = HEADER_SENHA, required = false) String senhaInformada) {
        return analisar(id, senhaInformada, Status.REJEITADO);
    }

    private PontoColeta analisar(Long id, String senhaInformada, Status novoStatus) {
        exigirSenha(senhaInformada);
        PontoColeta ponto = repositorio.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ponto não encontrado."));
        if (ponto.getStatus() != Status.PENDENTE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este ponto já foi analisado.");
        }
        ponto.setStatus(novoStatus);
        return ponto;
    }

    private void exigirSenha(String senhaInformada) {
        // Comparação em tempo constante para não vazar a senha por tempo de resposta.
        if (senhaInformada == null
                || !MessageDigest.isEqual(senha, senhaInformada.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Senha do painel incorreta.");
        }
    }
}
