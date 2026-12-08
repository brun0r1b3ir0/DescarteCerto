package br.descartecerto;

import br.descartecerto.PontoColeta.Status;
import br.descartecerto.PontoColeta.TipoResiduo;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pontos")
public class PontoController {

    private final PontoColetaRepository repositorio;

    public PontoController(PontoColetaRepository repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping
    public List<PontoColeta> listarAprovados(@RequestParam(required = false) TipoResiduo tipo) {
        return tipo == null
                ? repositorio.findByStatusOrderByNomeAsc(Status.APROVADO)
                : repositorio.buscarPorStatusETipo(Status.APROVADO, tipo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PontoColeta sugerir(@Valid @RequestBody NovoPontoRequest pedido) {
        return repositorio.save(pedido.paraEntidade());
    }
}
