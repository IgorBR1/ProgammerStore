const swaggerDocument = {
    openapi: "3.0.3",

    info: {
        title: "ProgammerStore API",
        version: "1.0.0",
        description: "API para comercialização de serviços de programação, projetos personalizados e pagamentos PIX."
    },

    servers: [
        {
            url: "/api",
            description: "Servidor da aplicação"
        }
    ],

  components: {
    securitySchemes: {
        bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT"
        }
    },

    schemas: {
        Customer: {
            type: "object",
            properties: {
                id: {
                    type: "string",
                    format: "uuid"
                },
                name: {
                    type: "string"
                },
                email: {
                    type: "string",
                    format: "email"
                },
                role: {
                    type: "string",
                    enum: ["USER", "ADMIN"]
                }
            }
        },

        ErrorResponse: {
            type: "object",
            properties: {
                message: {
                    type: "string"
                }
            }
        },
        Service: {
    type: "object",
    properties: {
        id: {
            type: "string",
            format: "uuid"
        },
        name: {
            type: "string",
            example: "Desenvolvimento de Landing Page"
        },
        description: {
            type: "string",
            example: "Criação de página responsiva."
        },
        priceCents: {
            type: "integer",
            example: 150000
        },
        isActive: {
            type: "boolean",
            example: true
        },
        createdAt: {
            type: "string",
            format: "date-time"
        },
        updatedAt: {
            type: "string",
            format: "date-time"
        }
    }
},

CreateService: {
    type: "object",
    required: ["name", "description", "priceCents"],
    properties: {
        name: {
            type: "string",
            minLength: 1,
            example: "Desenvolvimento de Landing Page"
        },
        description: {
            type: "string",
            minLength: 1,
            example: "Criação de página responsiva."
        },
        priceCents: {
            type: "integer",
            minimum: 1,
            maximum: 2147483647,
            description: "Preço do serviço em centavos.",
            example: 150000
        }
    }
},

UpdateService: {
    type: "object",
    minProperties: 1,
    properties: {
        name: {
            type: "string",
            minLength: 1
        },
        description: {
            type: "string",
            minLength: 1
        },
        priceCents: {
            type: "integer",
            minimum: 1,
            maximum: 2147483647
        },
        isActive: {
            type: "boolean"
        }
    }
},

ServiceListResponse: {
    type: "object",
    properties: {
        services: {
            type: "array",
            items: {
                $ref: "#/components/schemas/Service"
            }
        }
    }
},

ServiceResponse: {
    type: "object",
    properties: {
        service: {
            $ref: "#/components/schemas/Service"
        }
    }
},

ServiceMutationResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        service: {
            $ref: "#/components/schemas/Service"
        }
    }
},
OrderStatus: {
    type: "string",
    enum: [
        "PENDING",
        "AWAITING_PAYMENT",
        "PAID",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED"
    ]
},

OrderType: {
    type: "string",
    enum: ["CATALOG", "CUSTOM_PROJECT"]
},

OrderItem: {
    type: "object",
    properties: {
        id: {
            type: "string",
            format: "uuid"
        },
        serviceId: {
            type: "string",
            format: "uuid"
        },
        serviceName: {
            type: "string"
        },
        quantity: {
            type: "integer",
            example: 1
        },
        unitPriceCents: {
            type: "integer",
            example: 30000
        }
    }
},

OrderCustomer: {
    type: "object",
    properties: {
        id: {
            type: "string",
            format: "uuid"
        },
        name: {
            type: "string"
        },
        email: {
            type: "string",
            format: "email"
        }
    }
},

OrderProjectRequest: {
    type: "object",
    nullable: true,
    properties: {
        id: {
            type: "string",
            format: "uuid"
        },
        title: {
            type: "string"
        },
        description: {
            type: "string"
        }
    }
},

Order: {
    type: "object",
    properties: {
        id: {
            type: "string",
            format: "uuid"
        },
        type: {
            $ref: "#/components/schemas/OrderType"
        },
        status: {
            $ref: "#/components/schemas/OrderStatus"
        },
        totalCents: {
            type: "integer",
            example: 30000
        },
        customerId: {
            type: "string",
            format: "uuid"
        },
        items: {
            type: "array",
            items: {
                $ref: "#/components/schemas/OrderItem"
            }
        },
        projectRequest: {
            $ref: "#/components/schemas/OrderProjectRequest"
        },
        customer: {
            $ref: "#/components/schemas/OrderCustomer"
        },
        createdAt: {
            type: "string",
            format: "date-time"
        },
        updatedAt: {
            type: "string",
            format: "date-time"
        }
    }
},

CreateOrderItem: {
    type: "object",
    required: ["serviceId", "quantity"],
    properties: {
        serviceId: {
            type: "string",
            format: "uuid"
        },
        quantity: {
            type: "integer",
            minimum: 1,
            example: 1
        }
    }
},

CreateOrder: {
    type: "object",
    required: ["items"],
    properties: {
        items: {
            type: "array",
            minItems: 1,
            items: {
                $ref: "#/components/schemas/CreateOrderItem"
            }
        }
    }
},

UpdateOrderStatus: {
    type: "object",
    required: ["status"],
    properties: {
        status: {
            type: "string",
            enum: [
                "AWAITING_PAYMENT",
                "IN_PROGRESS",
                "COMPLETED",
                "CANCELLED"
            ],
            example: "IN_PROGRESS"
        }
    }
},

OrderResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        order: {
            $ref: "#/components/schemas/Order"
        }
    }
},

OrderListResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        orders: {
            type: "array",
            items: {
                $ref: "#/components/schemas/Order"
            }
        }
    }
},
ProjectRequestStatus: {
    type: "string",
    enum: [
        "SUBMITTED",
        "IN_REVIEW",
        "QUOTED",
        "ACCEPTED",
        "REJECTED",
        "CONVERTED"
    ]
},

ProjectRequest: {
    type: "object",
    properties: {
        id: {
            type: "string",
            format: "uuid"
        },
        customerId: {
            type: "string",
            format: "uuid"
        },
        title: {
            type: "string"
        },
        description: {
            type: "string"
        },
        requirements: {
            type: "string",
            nullable: true
        },
        budgetCents: {
            type: "integer",
            nullable: true,
            example: 200000
        },
        quotedPriceCents: {
            type: "integer",
            nullable: true,
            example: 250000
        },
        status: {
            $ref: "#/components/schemas/ProjectRequestStatus"
        },
        createdAt: {
            type: "string",
            format: "date-time"
        },
        updatedAt: {
            type: "string",
            format: "date-time"
        }
    }
},

CreateProjectRequest: {
    type: "object",
    required: ["title", "description"],
    properties: {
        title: {
            type: "string",
            minLength: 1,
            example: "Sistema de gerenciamento de estoque"
        },
        description: {
            type: "string",
            minLength: 1,
            example: "Desenvolvimento de um sistema web para controle de estoque."
        },
        requirements: {
            type: "string",
            example: "Autenticação, cadastro de produtos e relatórios."
        },
        budgetCents: {
            type: "integer",
            minimum: 1,
            description: "Orçamento estimado pelo cliente em centavos.",
            example: 200000
        }
    }
},

ReviewProjectRequest: {
    type: "object",
    required: ["status"],
    properties: {
        status: {
            type: "string",
            enum: ["IN_REVIEW", "QUOTED"]
        },
        quotedPriceCents: {
            type: "integer",
            minimum: 1,
            description: "Obrigatório quando o status informado for QUOTED.",
            example: 250000
        }
    },
    oneOf: [
        {
            properties: {
                status: {
                    type: "string",
                    enum: ["IN_REVIEW"]
                }
            }
        },
        {
            required: ["quotedPriceCents"],
            properties: {
                status: {
                    type: "string",
                    enum: ["QUOTED"]
                }
            }
        }
    ]
},

RespondProjectRequest: {
    type: "object",
    required: ["status"],
    properties: {
        status: {
            type: "string",
            enum: ["ACCEPTED", "REJECTED"],
            example: "ACCEPTED"
        }
    }
},

ProjectRequestResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        projectRequest: {
            $ref: "#/components/schemas/ProjectRequest"
        }
    }
},

ProjectRequestListResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        requests: {
            type: "array",
            items: {
                $ref: "#/components/schemas/ProjectRequest"
            }
        }
    }
},
PaymentStatus: {
    type: "string",
    enum: [
        "PENDING",
        "APPROVED",
        "DECLINED",
        "FAILED",
        "CANCELLED",
        "EXPIRED"
    ]
},

PaymentProvider: {
    type: "string",
    enum: ["JUNTOS_SE_FAZ"]
},

Payment: {
    type: "object",
    properties: {
        id: {
            type: "string",
            format: "uuid",
            description: "Identificador interno do pagamento."
        },
        provider: {
            $ref: "#/components/schemas/PaymentProvider"
        },
        externalId: {
            type: "string",
            nullable: true,
            description: "Identificador do pagamento no gateway.",
            example: "payments_637d21929ad61629"
        },
        status: {
            $ref: "#/components/schemas/PaymentStatus"
        },
        amountCents: {
            type: "integer",
            example: 30000
        },
        paymentMethod: {
            type: "string",
            enum: ["PIX"]
        },
        pixCode: {
            type: "string",
            nullable: true,
            description: "Código PIX retornado pelo gateway. Códigos simulados não permitem pagamentos reais.",
            example: "SIMULATED_PIX_NOT_PAYABLE_payments_637d21929ad61629"
        },
        gatewayStatus: {
            type: "string",
            nullable: true,
            enum: [
                "pending",
                "approved",
                "declined",
                "failed",
                "cancelled",
                "expired",
                null
            ]
        },
        simulated: {
            type: "boolean",
            description: "Indica se o pagamento foi simulado pelo gateway.",
            example: true
        },
        orderId: {
            type: "string",
            format: "uuid"
        },
        order: {
            $ref: "#/components/schemas/Order"
        },
        createdAt: {
            type: "string",
            format: "date-time"
        },
        updatedAt: {
            type: "string",
            format: "date-time"
        }
    }
},

CreatePayment: {
    type: "object",
    required: ["orderId", "paymentMethod"],
    properties: {
        orderId: {
            type: "string",
            format: "uuid",
            description: "Identificador do pedido que receberá o pagamento."
        },
        paymentMethod: {
            type: "string",
            enum: ["PIX"],
            example: "PIX"
        }
    }
},

SimulatePayment: {
    type: "object",
    required: ["action"],
    properties: {
        action: {
            type: "string",
            enum: [
                "approve",
                "decline",
                "cancel",
                "expire"
            ],
            example: "approve"
        }
    }
},

PaymentResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        payment: {
            $ref: "#/components/schemas/Payment"
        }
    }
},

PaymentListResponse: {
    type: "object",
    properties: {
        message: {
            type: "string"
        },
        simulationsEnabled: {
            type: "boolean",
            description: "Indica se o usuário é administrador e se as simulações estão habilitadas no ambiente."
        },
        payments: {
            type: "array",
            items: {
                $ref: "#/components/schemas/Payment"
            }
        }
    }
},

    }
},

    tags: [
        { name: "Auth" },
        { name: "Customers" },
        { name: "Services" },
        { name: "Orders" },
        { name: "Project Requests" },
        { name: "Payments" }
    ],

    paths: {
    "/auth/login": {
        post: {
            tags: ["Auth"],
            summary: "Autenticar cliente",
            description: "Autentica o cliente e retorna um token JWT válido por 24 horas.",

            requestBody: {
                required: true,
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            required: ["email", "password"],
                            properties: {
                                email: {
                                    type: "string",
                                    format: "email",
                                    example: "cliente@example.com"
                                },
                                password: {
                                    type: "string",
                                    format: "password",
                                    example: "senha_de_exemplo"
                                }
                            }
                        }
                    }
                }
            },

            responses: {
                "200": {
                    description: "Login realizado com sucesso.",
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    message: {
                                        type: "string",
                                        example: "Login realizado com sucesso!"
                                    },
                                    token: {
                                        type: "string"
                                    },
                                    customer: {
                                        $ref: "#/components/schemas/Customer"
                                    }
                                }
                            }
                        }
                    }
                },

                "400": {
                    description: "E-mail e senha são obrigatórios.",
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/ErrorResponse"
                            }
                        }
                    }
                },

                "401": {
                    description: "E-mail ou senha inválidos.",
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/ErrorResponse"
                            }
                        }
                    }
                },

                "500": {
                    description: "Erro interno ao realizar login."
                }
            }
        }
    },

    "/auth/me": {
        get: {
            tags: ["Auth"],
            summary: "Consultar usuário autenticado",
            description: "Retorna os dados do cliente associado ao token JWT.",

            security: [
                {
                    bearerAuth: []
                }
            ],

            responses: {
                "200": {
                    description: "Cliente encontrado.",
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                    customer: {
                                        allOf: [
                                            {
                                                $ref: "#/components/schemas/Customer"
                                            },
                                            {
                                                type: "object",
                                                properties: {
                                                    createdAt: {
                                                        type: "string",
                                                        format: "date-time"
                                                    }
                                                }
                                            }
                                        ]
                                    }
                                }
                            }
                        }
                    }
                },

                "401": {
                    description: "Falha na autenticação."
                },

                "404": {
                    description: "Cliente não encontrado."
                },

                "500": {
                    description: "Erro interno ao buscar usuário."
                }
            }
        }
    }

   , "/customers/register": {
    post: {
        tags: ["Customers"],
        summary: "Cadastrar cliente",
        description: "Realiza o cadastro de um novo cliente. A senha deve possuir pelo menos 8 caracteres.",

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        type: "object",
                        required: ["name", "email", "password"],
                        properties: {
                            name: {
                                type: "string",
                                example: "Cliente Teste"
                            },
                            email: {
                                type: "string",
                                format: "email",
                                example: "cliente@example.com"
                            },
                            password: {
                                type: "string",
                                format: "password",
                                minLength: 8,
                                example: "Senha123456"
                            }
                        }
                    }
                }
            }
        },

        responses: {
            "201": {
                description: "Cliente cadastrado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            properties: {
                                message: {
                                    type: "string",
                                    example: "Cliente cadastrado com sucesso!"
                                },
                                customer: {
                                    allOf: [
                                        {
                                            $ref: "#/components/schemas/Customer"
                                        },
                                        {
                                            type: "object",
                                            properties: {
                                                createdAt: {
                                                    type: "string",
                                                    format: "date-time"
                                                }
                                            }
                                        }
                                    ]
                                }
                            }
                        }
                    }
                }
            },

            "400": {
                description: "Dados inválidos, campos obrigatórios ausentes ou senha com menos de 8 caracteres.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "409": {
                description: "Este e-mail já está cadastrado.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "500": {
                description: "Erro interno ao cadastrar cliente.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            }
        }
    }
},
"/services": {
    get: {
        tags: ["Services"],
        summary: "Listar serviços ativos",
        description: "Retorna os serviços disponíveis no catálogo, ordenados pela data de criação.",

        responses: {
            "200": {
                description: "Serviços listados com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ServiceListResponse"
                        }
                    }
                }
            },

            "500": {
                description: "Erro interno ao listar serviços."
            }
        }
    },

    post: {
        tags: ["Services"],
        summary: "Cadastrar serviço",
        description: "Cadastra um novo serviço no catálogo. Operação exclusiva de administradores.",

        security: [
            { bearerAuth: [] }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/CreateService"
                    }
                }
            }
        },

        responses: {
            "201": {
                description: "Serviço cadastrado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ServiceMutationResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Nome, descrição ou preço inválido.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Falha na autenticação."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "500": {
                description: "Erro interno ao cadastrar serviço."
            }
        }
    }
},
"/services/admin": {
    get: {
        tags: ["Services"],
        summary: "Listar todos os serviços",
        description: "Retorna serviços ativos e inativos. Operação exclusiva de administradores.",

        security: [
            { bearerAuth: [] }
        ],

        responses: {
            "200": {
                description: "Serviços listados com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ServiceListResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Falha na autenticação."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "500": {
                description: "Erro interno ao listar serviços."
            }
        }
    }
},
"/services/{id}": {
    parameters: [
        {
            name: "id",
            in: "path",
            required: true,
            description: "Identificador do serviço.",
            schema: {
                type: "string",
                format: "uuid"
            }
        }
    ],

    get: {
        tags: ["Services"],
        summary: "Consultar serviço",
        description: "Retorna os dados de um serviço ativo.",

        responses: {
            "200": {
                description: "Serviço encontrado.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ServiceResponse"
                        }
                    }
                }
            },

            "404": {
                description: "Serviço não encontrado ou inativo.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "500": {
                description: "Erro interno ao buscar serviço."
            }
        }
    },

    put: {
        tags: ["Services"],
        summary: "Atualizar serviço",
        description: "Atualiza os campos informados de um serviço ativo ou inativo. Permite também sua reativação.",

        security: [
            { bearerAuth: [] }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/UpdateService"
                    }
                }
            }
        },

        responses: {
            "200": {
                description: "Serviço atualizado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ServiceMutationResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Campos inválidos ou nenhum campo informado.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Falha na autenticação."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "404": {
                description: "Serviço não encontrado."
            },

            "500": {
                description: "Erro interno ao atualizar serviço."
            }
        }
    },

    delete: {
        tags: ["Services"],
        summary: "Desativar serviço",
        description: "Desativa um serviço sem excluir seu registro do banco de dados.",

        security: [
            { bearerAuth: [] }
        ],

        responses: {
            "200": {
                description: "Serviço desativado com sucesso ou já desativado.",
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            properties: {
                                message: {
                                    type: "string"
                                }
                            }
                        },
                        examples: {
                            deactivated: {
                                value: {
                                    message: "Serviço desativado com sucesso!"
                                }
                            },
                            alreadyInactive: {
                                value: {
                                    message: "O serviço já está desativado."
                                }
                            }
                        }
                    }
                }
            },

            "401": {
                description: "Falha na autenticação."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "404": {
                description: "Serviço não encontrado."
            },

            "500": {
                description: "Erro interno ao desativar serviço."
            }
        }
    }
},
"/orders": {
    post: {
        tags: ["Orders"],
        summary: "Criar pedido",
        description: "Cria um pedido do catálogo utilizando serviços ativos. Os preços e o valor total são calculados pelo backend. O status inicial é PENDING.",

        security: [
            { bearerAuth: [] }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/CreateOrder"
                    }
                }
            }
        },

        responses: {
            "201": {
                description: "Pedido criado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/OrderResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Itens inválidos, pedido vazio ou serviços inexistentes ou inativos.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "500": {
                description: "Erro interno ao criar pedido."
            }
        }
    },

    get: {
        tags: ["Orders"],
        summary: "Listar pedidos",
        description: "Retorna os pedidos do usuário autenticado. Administradores podem consultar todos os pedidos, incluindo os dados dos clientes. A listagem é ordenada do pedido mais recente para o mais antigo.",

        security: [
            { bearerAuth: [] }
        ],

        responses: {
            "200": {
                description: "Pedidos encontrados com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/OrderListResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "500": {
                description: "Erro interno ao listar pedidos."
            }
        }
    }
},
"/orders/{id}": {
    get: {
        tags: ["Orders"],
        summary: "Consultar pedido",
        description: "Retorna os dados de um pedido. Usuários comuns podem consultar somente seus próprios pedidos. Administradores podem consultar qualquer pedido.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador do pedido.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        responses: {
            "200": {
                description: "Pedido encontrado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/OrderResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "404": {
                description: "Pedido não encontrado ou não pertencente ao usuário autenticado.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "500": {
                description: "Erro interno ao consultar pedido."
            }
        }
    }
},
"/orders/{id}/status": {
    patch: {
        tags: ["Orders"],
        summary: "Atualizar status do pedido",
        description: "Operação exclusiva de administradores. Respeita as transições de status permitidas. O status PAID não pode ser definido manualmente, dependendo da confirmação do pagamento.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador do pedido.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/UpdateOrderStatus"
                    },
                    examples: {
                        awaitingPayment: {
                            summary: "Aguardar pagamento",
                            value: {
                                status: "AWAITING_PAYMENT"
                            }
                        },
                        inProgress: {
                            summary: "Iniciar execução",
                            value: {
                                status: "IN_PROGRESS"
                            }
                        },
                        completed: {
                            summary: "Concluir pedido",
                            value: {
                                status: "COMPLETED"
                            }
                        },
                        cancelled: {
                            summary: "Cancelar pedido",
                            value: {
                                status: "CANCELLED"
                            }
                        }
                    }
                }
            }
        },

        responses: {
            "200": {
                description: "Status do pedido atualizado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/OrderResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Status inválido, transição não permitida ou alteração concorrente do pedido.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "403": {
                description: "Acesso restrito a administradores ou tentativa de definir manualmente o status PAID.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "404": {
                description: "Pedido não encontrado."
            },

            "500": {
                description: "Erro interno ao atualizar pedido."
            }
        }
    }
},
"/project-requests": {
    post: {
        tags: ["Project Requests"],
        summary: "Criar solicitação de projeto",
        description: "Cria uma solicitação de projeto personalizado vinculada ao usuário autenticado. O status inicial é SUBMITTED.",

        security: [
            { bearerAuth: [] }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/CreateProjectRequest"
                    }
                }
            }
        },

        responses: {
            "201": {
                description: "Solicitação enviada com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ProjectRequestResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Título, descrição, requisitos ou orçamento inválidos.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "500": {
                description: "Erro interno ao criar solicitação."
            }
        }
    },

    get: {
        tags: ["Project Requests"],
        summary: "Listar solicitações",
        description: "Retorna as solicitações do usuário autenticado. Administradores podem consultar todas as solicitações.",

        security: [
            { bearerAuth: [] }
        ],

        responses: {
            "200": {
                description: "Solicitações encontradas com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ProjectRequestListResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "500": {
                description: "Erro interno ao listar solicitações."
            }
        }
    }
},
"/project-requests/{id}": {
    get: {
        tags: ["Project Requests"],
        summary: "Consultar solicitação",
        description: "Consulta uma solicitação específica. Usuários comuns podem consultar somente suas próprias solicitações.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador da solicitação.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        responses: {
            "200": {
                description: "Solicitação encontrada com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ProjectRequestResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "404": {
                description: "Solicitação não encontrada ou não pertencente ao usuário.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "500": {
                description: "Erro interno ao consultar solicitação."
            }
        }
    }
},
"/project-requests/{id}/review": {
    patch: {
        tags: ["Project Requests"],
        summary: "Analisar solicitação e enviar orçamento",
        description: "Operação exclusiva de administradores. Permite iniciar a análise de uma solicitação SUBMITTED ou enviar um orçamento para uma solicitação IN_REVIEW.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador da solicitação.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/ReviewProjectRequest"
                    },
                    examples: {
                        review: {
                            summary: "Iniciar análise",
                            value: {
                                status: "IN_REVIEW"
                            }
                        },
                        quote: {
                            summary: "Enviar orçamento",
                            value: {
                                status: "QUOTED",
                                quotedPriceCents: 250000
                            }
                        }
                    }
                }
            }
        },

        responses: {
            "200": {
                description: "Solicitação atualizada com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ProjectRequestResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Status inválido, orçamento inválido ou transição não permitida.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "404": {
                description: "Solicitação não encontrada."
            },

            "500": {
                description: "Erro interno ao analisar solicitação."
            }
        }
    }
},
"/project-requests/{id}/convert": {
    post: {
        tags: ["Project Requests"],
        summary: "Converter solicitação em pedido",
        description: "Operação exclusiva de administradores. Converte uma solicitação ACCEPTED em um pedido CUSTOM_PROJECT com status PENDING. O valor do pedido corresponde ao orçamento aceito pelo cliente.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador da solicitação.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        responses: {
            "201": {
                description: "Solicitação convertida em pedido com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            properties: {
                                message: {
                                    type: "string",
                                    example: "Solicitação convertida em pedido com sucesso!"
                                },
                                order: {
                                    allOf: [
                                        {
                                            $ref: "#/components/schemas/Order"
                                        },
                                        {
                                            type: "object",
                                            properties: {
                                                projectRequestId: {
                                                    type: "string",
                                                    format: "uuid"
                                                },
                                                projectRequest: {
                                                    $ref: "#/components/schemas/ProjectRequest"
                                                }
                                            }
                                        }
                                    ]
                                }
                            }
                        }
                    }
                }
            },

            "400": {
                description: "Solicitação não aceita, orçamento inválido ou solicitação já convertida.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "404": {
                description: "Solicitação não encontrada."
            },

            "500": {
                description: "Erro interno ao converter solicitação."
            }
        }
    }
},
"/payments": {
    post: {
        tags: ["Payments"],
        summary: "Criar pagamento PIX",
        description: "Cria um pagamento PIX integrado ao gateway Juntos Se Faz. O pedido deve pertencer ao usuário autenticado, estar disponível para pagamento e não possuir outro pagamento pendente. O valor é obtido diretamente do pedido registrado no banco de dados.",

        security: [
            { bearerAuth: [] }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/CreatePayment"
                    }
                }
            }
        },

        responses: {
            "201": {
                description: "Pagamento registrado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/PaymentResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Dados inválidos, pedido indisponível para pagamento, pagamento pendente existente ou erro na integração com o gateway.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "404": {
                description: "Pedido não encontrado ou não pertencente ao usuário."
            },

            "500": {
                description: "Erro interno ao registrar pagamento."
            }
        }
    },

    get: {
        tags: ["Payments"],
        summary: "Listar pagamentos",
        description: "Retorna os pagamentos associados aos pedidos do usuário autenticado. Administradores podem consultar todos os pagamentos, incluindo os dados dos clientes. Informa também se as simulações estão habilitadas.",

        security: [
            { bearerAuth: [] }
        ],

        responses: {
            "200": {
                description: "Pagamentos listados com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/PaymentListResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "500": {
                description: "Erro ao buscar pagamentos."
            }
        }
    }
},
"/payments/{id}/sync": {
    get: {
        tags: ["Payments"],
        summary: "Sincronizar status do pagamento",
        description: "Consulta o status do pagamento no gateway Juntos Se Faz e atualiza os registros locais. Pagamentos que já possuem status final e identificador externo são retornados sem nova consulta ao gateway. Usuários comuns podem sincronizar somente seus próprios pagamentos. Administradores podem sincronizar qualquer pagamento.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador interno do pagamento. Não utilize o ID do pedido ou o identificador externo do gateway.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        responses: {
            "200": {
                description: "Status do pagamento sincronizado com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/PaymentResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Identificador inválido, pagamento sem identificador externo, resposta inválida do gateway, aprovação simulada não permitida ou falha na sincronização.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "404": {
                description: "Pagamento não encontrado ou não pertencente ao usuário."
            }
        }
    }
},
"/payments/{id}/simulate": {
    post: {
        tags: ["Payments"],
        summary: "Simular resultado de pagamento",
        description: "Operação exclusiva de administradores. Permite simular aprovação, recusa, cancelamento ou expiração de pagamentos no ambiente de testes do Juntos Se Faz. Exige um pagamento simulado e pendente, com identificador externo e pedido em AWAITING_PAYMENT. A funcionalidade é bloqueada em produção e depende da variável JUNTOS_SE_FAZ_SIMULATIONS_ENABLED.",

        security: [
            { bearerAuth: [] }
        ],

        parameters: [
            {
                name: "id",
                in: "path",
                required: true,
                description: "Identificador interno do pagamento.",
                schema: {
                    type: "string",
                    format: "uuid"
                }
            }
        ],

        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        $ref: "#/components/schemas/SimulatePayment"
                    },
                    examples: {
                        approve: {
                            summary: "Aprovar pagamento",
                            value: {
                                action: "approve"
                            }
                        },
                        decline: {
                            summary: "Recusar pagamento",
                            value: {
                                action: "decline"
                            }
                        },
                        cancel: {
                            summary: "Cancelar pagamento",
                            value: {
                                action: "cancel"
                            }
                        },
                        expire: {
                            summary: "Expirar pagamento",
                            value: {
                                action: "expire"
                            }
                        }
                    }
                }
            }
        },

        responses: {
            "200": {
                description: "Simulação de pagamento realizada com sucesso.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/PaymentResponse"
                        }
                    }
                }
            },

            "400": {
                description: "Ação inválida, simulação desabilitada, pagamento não pendente, pagamento não simulado, pedido indisponível ou erro no gateway.",
                content: {
                    "application/json": {
                        schema: {
                            $ref: "#/components/schemas/ErrorResponse"
                        }
                    }
                }
            },

            "401": {
                description: "Usuário não autenticado."
            },

            "403": {
                description: "Acesso restrito a administradores."
            },

            "404": {
                description: "Pagamento não encontrado."
            }
        }
    }
},

}
};

export default swaggerDocument;