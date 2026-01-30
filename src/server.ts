import express from "express";
import { MemoryInboundRepo } from "./infrastructure/memoryStore";
import { InboundEvent } from "./domain/events";

const app = express();
app.use(express.urlencoded({ extended: false }));
const inbound = new MemoryInboundRepo();

app.post("/webhook/sms", (req, res) => {
  const from = req.body.From as string;
  const to = req.body.To as string;
  const body = req.body.Body as string;
  if (!from || !to) { res.status(400).send("bad_request"); return; }
  const evt: InboundEvent = {
    inboundId: `${Date.now()}-${Math.random()}`,
    clienteId: from,
    canal: "sms",
    endpointId: to,
    contenidoNormalizado: body || "",
    tipo: "texto",
    createdAt: new Date()
  };
  inbound.save(evt);
  console.log(JSON.stringify(evt));
  res.status(200).send("ok");
});

app.get("/inbox/:clienteId", (req, res) => {
  const cid = req.params.clienteId as string;
  const list = inbound.getByCliente(cid);
  res.json(list);
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`listening:${port}`);
});
