using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;

namespace SmartOffer.API.Controllers;

[ApiController]
public class SlotsController : ControllerBase
{
    private readonly ISlotService _service;

    public SlotsController(ISlotService service) => _service = service;

    [HttpPost("api/slots")]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CreateSlotRequest request)
    {
        var result = await _service.CreateAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpGet("api/slots")]
    [Authorize]
    public async Task<IActionResult> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(result);
    }

    [HttpGet("api/offers/{offerId:guid}/slots")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByOffer(Guid offerId)
    {
        var result = await _service.GetByOfferIdAsync(offerId);
        return Ok(result);
    }

    [HttpPut("api/slots/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSlotRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpDelete("api/slots/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _service.DeleteAsync(id);
        return result.Success ? Ok(result) : NotFound(result);
    }
}
