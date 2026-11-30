import "@typespec/http";
import "@typespec/openapi";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{ title: "Service API" })
@info(#{ version: "0.1.0" })
namespace Service;

