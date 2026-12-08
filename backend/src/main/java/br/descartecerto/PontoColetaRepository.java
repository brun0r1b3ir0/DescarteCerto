package br.descartecerto;

import br.descartecerto.PontoColeta.Status;
import br.descartecerto.PontoColeta.TipoResiduo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PontoColetaRepository extends JpaRepository<PontoColeta, Long> {

    List<PontoColeta> findByStatusOrderByNomeAsc(Status status);

    @Query("select p from PontoColeta p where p.status = :status and :tipo member of p.tiposResiduo order by p.nome")
    List<PontoColeta> buscarPorStatusETipo(Status status, TipoResiduo tipo);

    List<PontoColeta> findByStatusOrderByCriadoEmAsc(Status status);
}
