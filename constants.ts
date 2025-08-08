
import { HldSectionKey } from './types';

interface HldSectionInfo {
    key: HldSectionKey;
    title: string;
    placeholder: string;
}

export const HLD_SECTIONS: HldSectionInfo[] = [
    { key: 'objective', title: 'Objetivo da Tela', placeholder: 'Descreva o que esta tela faz e para que serve. Este campo é crucial para a IA gerar conteúdo relevante para outras seções.' },
    { key: 'fields', title: 'Campos', placeholder: 'Liste todos os campos, botões e elementos visíveis para o usuário. Ex: Campo "Nome" (texto), Botão "Salvar".' },
    { key: 'processes', title: 'Processos', placeholder: 'Descreva os processos de backend ou lógicas complexas que esta tela dispara. Ex: "Ao clicar em Salvar, o sistema realiza o cálculo de imposto..."' },
    { key: 'integrations', title: 'Integrações', placeholder: 'Liste os sistemas externos com os quais esta tela se integra. Ex: "API de Pagamentos", "Serviço de CEP".' },
    { key: 'inputData', title: 'Dados de Entrada', placeholder: 'Especifique os dados que a tela recebe para funcionar. Ex: "ID do usuário logado", "Dados do carrinho de compras".' },
    { key: 'outputData', title: 'Dados de Saída', placeholder: 'Especifique os dados que a tela produz ou retorna. Ex: "ID do pedido gerado", "Status da transação".' },
    { key: 'validation', title: 'Validação em Tela', placeholder: 'Liste todas as validações de campos. Ex: "Campo CPF deve ter 11 dígitos", "Campo E-mail deve ser válido".' },
    { key: 'mainFlow', title: 'Fluxo Principal', placeholder: 'Descreva o caminho feliz, passo a passo, que o usuário segue para completar a tarefa principal.' },
    { key: 'alternativeFlow', title: 'Fluxo Alternativo', placeholder: 'Descreva caminhos alternativos válidos. Ex: "Usuário clica em Cancelar", "Usuário opta por não preencher campos opcionais".' },
    { key: 'exceptionFlow', title: 'Fluxo de Exceção', placeholder: 'Descreva o que acontece em caso de erros. Ex: "Sistema fora do ar", "Dados inválidos recebidos da API".' },
    { key: 'generalRules', title: 'Regras Gerais', placeholder: 'Liste regras que se aplicam à tela de forma geral. Ex: "A tela só é acessível para usuários autenticados".' },
    { key: 'businessRules', title: 'Regras de Negócio', placeholder: 'Descreva regras de negócio específicas desta funcionalidade. Ex: "Clientes com mais de 5 compras têm 10% de desconto".' },
    { key: 'standardMessages', title: 'Mensagens Padrão', placeholder: 'Liste mensagens de sucesso, confirmação ou informativas. Ex: "Dados salvos com sucesso!", "Deseja realmente excluir este item?".' },
    { key: 'errorMessages', title: 'Mensagens de Erro', placeholder: 'Liste mensagens de erro que aparecem para o usuário. Ex: "CPF inválido, por favor verifique.", "Ocorreu um erro ao conectar com o servidor.".' },
    { key: 'assumptions', title: 'Premissas', placeholder: 'Descreva premissas ou condições assumidas para o funcionamento da tela. Ex: "Assume-se que o serviço de autenticação está disponível".' },
];
