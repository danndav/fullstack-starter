import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { AuthCtx } from '../../../../../aop/context/context.decorator.js';
import type { AuthenticatedContext } from '../../../../../aop/context/context.interface.js';
import { PaginationQueryDto } from '../../../../generic/pagination/pagination-query.dto.js';
import { NotesService } from '../../../application/services/notes.service.js';
import { CreateNoteDto } from '../dto/input/create-note.dto.js';
import { UpdateNoteDto } from '../dto/input/update-note.dto.js';
import { NoteResponseDto, PaginatedNotesResponseDto } from '../dto/output/note-response.dto.js';

@ApiTags('Notes')
@ApiBearerAuth()
@ApiCookieAuth()
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  @ApiOperation({ summary: 'Your notes, newest first' })
  @ApiOkResponse({ type: PaginatedNotesResponseDto })
  list(@AuthCtx() ctx: AuthenticatedContext, @Query() query: PaginationQueryDto): Promise<PaginatedNotesResponseDto> {
    return this.notesService.list(ctx, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a note' })
  @ApiOkResponse({ type: NoteResponseDto })
  create(@AuthCtx() ctx: AuthenticatedContext, @Body() body: CreateNoteDto): Promise<NoteResponseDto> {
    return this.notesService.create(ctx, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One of your notes' })
  @ApiOkResponse({ type: NoteResponseDto })
  get(@AuthCtx() ctx: AuthenticatedContext, @Param('id', ParseUUIDPipe) id: string): Promise<NoteResponseDto> {
    return this.notesService.get(ctx, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Change a note' })
  @ApiOkResponse({ type: NoteResponseDto })
  update(
    @AuthCtx() ctx: AuthenticatedContext,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateNoteDto,
  ): Promise<NoteResponseDto> {
    return this.notesService.update(ctx, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a note' })
  @ApiNoContentResponse()
  remove(@AuthCtx() ctx: AuthenticatedContext, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.notesService.remove(ctx, id);
  }
}
