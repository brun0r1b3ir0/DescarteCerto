package br.descartecerto;

import br.descartecerto.PontoColeta.TipoResiduo;
import jakarta.validation.constraints.*;

import java.util.Set;

public record NovoPontoRequest(
        @NotBlank(message = "Informe o nome do ponto.")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres.")
        String nome,

        @NotBlank(message = "Informe o bairro.")
        @Size(max = 80, message = "O bairro deve ter no máximo 80 caracteres.")
        String bairro,

        @NotBlank(message = "Informe o endereço do ponto.")
        @Size(max = 200, message = "O endereço deve ter no máximo 200 caracteres.")
        String endereco,

        @NotNull(message = "Clique no mapa para marcar o local.")
        @DecimalMin(value = "-90", message = "Latitude inválida.")
        @DecimalMax(value = "90", message = "Latitude inválida.")
        Double latitude,

        @NotNull(message = "Clique no mapa para marcar o local.")
        @DecimalMin(value = "-180", message = "Longitude inválida.")
        @DecimalMax(value = "180", message = "Longitude inválida.")
        Double longitude,

        @NotEmpty(message = "Escolha pelo menos um tipo de resíduo.")
        Set<@NotNull(message = "Tipo de resíduo inválido.") TipoResiduo> tiposResiduo,

        @NotBlank(message = "Informe o horário de funcionamento.")
        @Size(max = 100, message = "O horário deve ter no máximo 100 caracteres.")
        String horario
) {
    PontoColeta paraEntidade() {
        return new PontoColeta(nome.strip(), bairro.strip(), endereco.strip(), latitude, longitude,
                tiposResiduo, horario.strip(), PontoColeta.Status.PENDENTE);
    }
}
